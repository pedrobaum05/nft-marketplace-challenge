
import { http, HttpResponse } from "msw"

import type { Wallet } from "@/types"
import { getActiveSession } from "./auth"

interface StoredWallet extends Wallet {
  userId: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isStoredWallet(value: unknown): value is StoredWallet {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === "string" &&
    typeof value.userId === "string" &&
    typeof value.address === "string" &&
    typeof value.name === "string" &&
    typeof value.balance === "string" &&
    (value.status === "connected" || value.status === "disconnected") &&
    typeof value.createdAt === "string"
  )
}

function readWallets(): StoredWallet[] {
  try {
    const stored = localStorage.getItem("nft-marketplace:mock-wallets")

    if (!stored) {
      return []
    }

    const parsed: unknown = JSON.parse(stored)

    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isStoredWallet)
  } catch {
    return []
  }
}

function saveWallets(wallets: StoredWallet[]): void {
  localStorage.setItem(
    "nft-marketplace:mock-wallets",
    JSON.stringify(wallets),
  )
}

function toPublicWallet(wallet: StoredWallet): Wallet {
  return {
    id: wallet.id,
    address: wallet.address,
    name: wallet.name,
    balance: wallet.balance,
    status: wallet.status,
    createdAt: wallet.createdAt,
  }
}

function getAuthenticatedWallet(
  walletId: string,
): { wallets: StoredWallet[]; wallet: StoredWallet } | null {
  const session = getActiveSession()

  if (!session) {
    return null
  }

  const wallets = readWallets()
  const wallet = wallets.find(
    (item) => item.id === walletId && item.userId === session.user.id,
  )

  if (!wallet) {
    return null
  }

  return { wallets, wallet }
}

export const walletHandlers = [
  http.get("/api/wallets", () => {
    const session = getActiveSession()

    if (!session) {
      return HttpResponse.json(
        { message: "Autenticação necessária." },
        { status: 401 },
      )
    }

    const wallets = readWallets()
      .filter((wallet) => wallet.userId === session.user.id)
      .map(toPublicWallet)

    return HttpResponse.json(wallets)
  }),

  http.post("/api/wallets", async ({ request }) => {
    const session = getActiveSession()

    if (!session) {
      return HttpResponse.json(
        { message: "Autenticação necessária." },
        { status: 401 },
      )
    }

    const body: unknown = await request.json()

    if (!isRecord(body)) {
      return HttpResponse.json(
        { message: "Dados da carteira inválidos." },
        { status: 400 },
      )
    }

    const name = typeof body.name === "string" ? body.name.trim() : ""
    const address =
      typeof body.address === "string" ? body.address.trim() : ""

    if (!name || !address) {
      return HttpResponse.json(
        { message: "Informe o nome e o endereço da carteira." },
        { status: 400 },
      )
    }

    const wallets = readWallets()

    const alreadyExists = wallets.some(
      (wallet) =>
        wallet.userId === session.user.id &&
        wallet.address.toLowerCase() === address.toLowerCase(),
    )

    if (alreadyExists) {
      return HttpResponse.json(
        { message: "Esta carteira já está cadastrada." },
        { status: 409 },
      )
    }

    const newWallet: StoredWallet = {
      id: `wallet-${crypto.randomUUID()}`,
      userId: session.user.id,
      name,
      address,
      balance: "0",
      status: "connected",
      createdAt: new Date().toISOString(),
    }

    saveWallets([...wallets, newWallet])

    return HttpResponse.json(toPublicWallet(newWallet), {
      status: 201,
    })
  }),

  // Desconecta a carteira, mas mantém seu registro.
  http.patch("/api/wallets/:walletId/disconnect", ({ params }) => {
    const result = getAuthenticatedWallet(String(params.walletId))

    if (!getActiveSession()) {
      return HttpResponse.json(
        { message: "Autenticação necessária." },
        { status: 401 },
      )
    }

    if (!result) {
      return HttpResponse.json(
        { message: "Carteira não encontrada." },
        { status: 404 },
      )
    }

    if (result.wallet.status === "disconnected") {
      return HttpResponse.json(
        { message: "Esta carteira já está desconectada." },
        { status: 409 },
      )
    }

    const updatedWallet: StoredWallet = {
      ...result.wallet,
      status: "disconnected",
    }

    const updatedWallets = result.wallets.map((wallet) =>
      wallet.id === updatedWallet.id ? updatedWallet : wallet,
    )

    saveWallets(updatedWallets)

    return HttpResponse.json(toPublicWallet(updatedWallet))
  }),

  // Edita o nome somente de carteiras conectadas.
  http.patch("/api/wallets/:walletId", async ({ params, request }) => {
    const result = getAuthenticatedWallet(String(params.walletId))

    if (!getActiveSession()) {
      return HttpResponse.json(
        { message: "Autenticação necessária." },
        { status: 401 },
      )
    }

    if (!result) {
      return HttpResponse.json(
        { message: "Carteira não encontrada." },
        { status: 404 },
      )
    }

    if (result.wallet.status !== "connected") {
      return HttpResponse.json(
        { message: "Somente carteiras conectadas podem ser editadas." },
        { status: 409 },
      )
    }

    const body: unknown = await request.json()

    if (
      !isRecord(body) ||
      Object.keys(body).some((key) => key !== "name")
    ) {
      return HttpResponse.json(
        { message: "Envie somente o novo nome da carteira." },
        { status: 400 },
      )
    }

    const name = typeof body.name === "string" ? body.name.trim() : ""

    if (!name) {
      return HttpResponse.json(
        { message: "Informe um nome válido para a carteira." },
        { status: 400 },
      )
    }

    const updatedWallet: StoredWallet = {
      ...result.wallet,
      name,
    }

    const updatedWallets = result.wallets.map((wallet) =>
      wallet.id === updatedWallet.id ? updatedWallet : wallet,
    )

    saveWallets(updatedWallets)

    return HttpResponse.json(toPublicWallet(updatedWallet))
  }),

  // Exclui definitivamente somente carteiras desconectadas.
  http.delete("/api/wallets/:walletId", ({ params }) => {
    const result = getAuthenticatedWallet(String(params.walletId))

    if (!getActiveSession()) {
      return HttpResponse.json(
        { message: "Autenticação necessária." },
        { status: 401 },
      )
    }

    if (!result) {
      return HttpResponse.json(
        { message: "Carteira não encontrada." },
        { status: 404 },
      )
    }

    if (result.wallet.status !== "disconnected") {
      return HttpResponse.json(
        { message: "Desconecte a carteira antes de excluí-la." },
        { status: 409 },
      )
    }

    const updatedWallets = result.wallets.filter(
      (wallet) => wallet.id !== result.wallet.id,
    )

    saveWallets(updatedWallets)

    return new HttpResponse(null, { status: 204 })
  }),
]
