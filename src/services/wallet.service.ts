
import type { ConnectWalletInput, Wallet } from "@/types"
import { api } from "./api"

interface UpdateWalletInput {
  name: string
}

export async function getWallets(): Promise<Wallet[]> {
  const { data } = await api.get<Wallet[]>("/wallets")
  return data
}

export async function connectWallet(
  input: ConnectWalletInput,
): Promise<Wallet> {
  const { data } = await api.post<Wallet>("/wallets", input)
  return data
}

export async function disconnectWallet(
  walletId: string,
): Promise<Wallet> {
  const { data } = await api.patch<Wallet>(
    `/wallets/${walletId}/disconnect`,
  )
  return data
}

export async function updateWallet(
  walletId: string,
  input: UpdateWalletInput,
): Promise<Wallet> {
  const { data } = await api.patch<Wallet>(
    `/wallets/${walletId}`,
    input,
  )
  return data
}

export async function deleteWallet(walletId: string): Promise<void> {
  await api.delete(`/wallets/${walletId}`)
}
