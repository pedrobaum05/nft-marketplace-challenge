
import { useEffect, useState, type FormEvent } from "react"
import { Link } from "@tanstack/react-router"

import { AppHeader } from "@/components/layout/app-header"
import { useAuth } from "@/hooks/use-auth"
import { useWallets } from "@/hooks/use-wallets"

export function AccountPage() {
  const {
    user,
    updateProfile,
    updatePassword,
    isUpdatingProfile,
    isUpdatingPassword,
  } = useAuth()

  const {
    wallets,
    isLoading,
    error,
    refetch,
    connect,
    disconnect,
    updateWallet,
    deleteWallet,
    isConnecting,
    isDisconnecting,
    isUpdatingWallet,
    isDeletingWallet,
  } = useWallets()

  const [profileName, setProfileName] = useState(user?.name ?? "")
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "")
  const [avatarPreviewError, setAvatarPreviewError] = useState(false)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [walletName, setWalletName] = useState("")
  const [walletAddress, setWalletAddress] = useState("")
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null)
  const [editingWalletName, setEditingWalletName] = useState("")

  const [profileFeedback, setProfileFeedback] = useState<string | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)

  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const [walletFeedback, setWalletFeedback] = useState<string | null>(null)
  const [walletError, setWalletError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return

    setProfileName(user.name)
    setAvatarUrl(user.avatarUrl ?? "")
    setAvatarPreviewError(false)
  }, [user])

  useEffect(() => {
    if (!editingWalletId) return

    const editingWallet = wallets.find(
      (wallet) => wallet.id === editingWalletId,
    )

    if (!editingWallet || editingWallet.status !== "connected") {
      setEditingWalletId(null)
      setEditingWalletName("")
    }
  }, [wallets, editingWalletId])

  if (!user) {
    return null
  }

  function clearProfileFeedback() {
    setProfileFeedback(null)
    setProfileError(null)
  }

  function clearPasswordFeedback() {
    setPasswordFeedback(null)
    setPasswordError(null)
  }

  function clearWalletFeedback() {
    setWalletFeedback(null)
    setWalletError(null)
  }

  async function handleUpdateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearProfileFeedback()

    const trimmedName = profileName.trim()
    const trimmedAvatarUrl = avatarUrl.trim()

    if (!trimmedName) {
      setProfileError("Informe seu nome antes de salvar.")
      return
    }

    try {
      await updateProfile({
        name: trimmedName,
        avatarUrl: trimmedAvatarUrl || null,
      })

      setProfileFeedback("Perfil atualizado com sucesso.")
    } catch {
      setProfileError("Não foi possível atualizar seu perfil. Tente novamente.")
    }
  }

  async function handleUpdatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearPasswordFeedback()

    if (newPassword !== confirmPassword) {
      setPasswordError("A confirmação da senha não corresponde.")
      return
    }

    if (newPassword.length < 8) {
      setPasswordError("A nova senha deve ter pelo menos 8 caracteres.")
      return
    }

    try {
      await updatePassword({
        currentPassword,
        newPassword,
      })

      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setPasswordFeedback("Senha alterada com sucesso.")
    } catch {
      setPasswordError(
        "Não foi possível alterar a senha. Verifique a senha atual e tente novamente.",
      )
    }
  }

  async function handleConnect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearWalletFeedback()

    const trimmedName = walletName.trim()
    const trimmedAddress = walletAddress.trim()

    if (!trimmedName || !trimmedAddress) {
      setWalletError("Preencha o nome e o endereço da carteira.")
      return
    }

    try {
      await connect({
        name: trimmedName,
        address: trimmedAddress,
      })

      setWalletName("")
      setWalletAddress("")
      setWalletFeedback("Carteira conectada com sucesso.")
    } catch {
      setWalletError(
        "Não foi possível conectar a carteira. Verifique os dados ou se ela já está cadastrada.",
      )
    }
  }

  function handleStartEditing(walletId: string, currentName: string) {
    clearWalletFeedback()
    setEditingWalletId(walletId)
    setEditingWalletName(currentName)
  }

  function handleCancelEditing() {
    setEditingWalletId(null)
    setEditingWalletName("")
  }

  async function handleUpdateWallet(
    event: FormEvent<HTMLFormElement>,
    walletId: string,
  ) {
    event.preventDefault()
    clearWalletFeedback()

    const wallet = wallets.find((item) => item.id === walletId)

    if (!wallet || wallet.status !== "connected") {
      handleCancelEditing()
      setWalletError("Somente carteiras conectadas podem ser editadas.")
      return
    }

    const trimmedName = editingWalletName.trim()

    if (!trimmedName) {
      setWalletError("Informe um nome válido para a carteira.")
      return
    }

    try {
      await updateWallet({
        walletId,
        name: trimmedName,
      })

      handleCancelEditing()
      setWalletFeedback("Nome da carteira atualizado com sucesso.")
    } catch {
      setWalletError("Não foi possível atualizar o nome da carteira.")
    }
  }

  async function handleDisconnect(walletId: string) {
    clearWalletFeedback()

    try {
      await disconnect(walletId)
      setWalletFeedback("Carteira desconectada com sucesso.")
    } catch {
      setWalletError("Não foi possível desconectar a carteira.")
    }
  }

  async function handleDeleteWallet(walletId: string) {
    const wallet = wallets.find((item) => item.id === walletId)

    if (!wallet || wallet.status !== "disconnected") {
      setWalletError("Somente carteiras desconectadas podem ser excluídas.")
      return
    }

    const confirmed = window.confirm(
      `Deseja realmente excluir a carteira "${wallet.name}"? Essa ação não poderá ser desfeita.`,
    )

    if (!confirmed) return

    clearWalletFeedback()

    try {
      await deleteWallet(walletId)
      setWalletFeedback("Carteira excluída com sucesso.")
    } catch {
      setWalletError("Não foi possível excluir a carteira.")
    }
  }

  const normalizedAvatarUrl = avatarUrl.trim()
  const avatarInitial = (profileName.trim() || user.name)
    .charAt(0)
    .toUpperCase()

  return (
    <>
      <AppHeader />

      <main className="min-h-screen space-y-8 bg-background p-8 text-foreground">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">Minha conta</h1>

          <Link
            to="/"
            className="rounded-md border border-border px-4 py-2 text-sm font-medium transition hover:border-primary hover:bg-muted"
          >
            Voltar ao catálogo
          </Link>
        </div>

        <section className="max-w-2xl space-y-6">
          <div>
            <h2 className="text-xl font-semibold">Dados da conta</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Atualize suas informações pessoais.
            </p>
          </div>

          <form
            onSubmit={handleUpdateProfile}
            className="space-y-4 rounded-lg border border-border bg-card p-6"
          >
            <div className="flex items-center gap-4">
              <div
                className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted"
                aria-label="Pré-visualização do avatar"
              >
                {normalizedAvatarUrl && !avatarPreviewError ? (
                  <img
                    key={normalizedAvatarUrl}
                    src={normalizedAvatarUrl}
                    alt={`Avatar de ${profileName || user.name}`}
                    className="h-full w-full object-cover"
                    onError={() => setAvatarPreviewError(true)}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="text-2xl font-semibold text-muted-foreground"
                  >
                    {avatarInitial}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <p className="font-medium">Pré-visualização do avatar</p>

                {normalizedAvatarUrl && avatarPreviewError ? (
                  <p role="alert" className="text-sm text-destructive">
                    Não foi possível carregar essa imagem. Verifique a URL.
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {normalizedAvatarUrl
                      ? "Confira como sua imagem ficará no perfil."
                      : "Adicione uma URL para exibir sua foto de perfil."}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-name" className="text-sm font-medium">
                Nome
              </label>
              <input
                id="profile-name"
                value={profileName}
                onChange={(event) => {
                  setProfileName(event.target.value)
                  clearProfileFeedback()
                }}
                required
                maxLength={100}
                autoComplete="name"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="profile-avatar" className="text-sm font-medium">
                URL do avatar
              </label>
              <input
                id="profile-avatar"
                type="url"
                value={avatarUrl}
                onChange={(event) => {
                  setAvatarUrl(event.target.value)
                  setAvatarPreviewError(false)
                  clearProfileFeedback()
                }}
                placeholder="https://exemplo.com/avatar.png"
                autoComplete="url"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
              <p className="text-xs text-muted-foreground">
                Deixe vazio para remover o avatar.
              </p>
            </div>

            <button
              type="submit"
              disabled={isUpdatingProfile || !profileName.trim()}
              className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdatingProfile ? "Salvando..." : "Salvar perfil"}
            </button>

            {profileFeedback && (
              <p role="status" className="text-sm text-green-600">
                {profileFeedback}
              </p>
            )}

            {profileError && (
              <p role="alert" className="text-sm text-destructive">
                {profileError}
              </p>
            )}
          </form>

          <form
            onSubmit={handleUpdatePassword}
            className="space-y-4 rounded-lg border border-border bg-card p-6"
          >
            <h3 className="text-lg font-semibold">Alterar senha</h3>

            <div className="space-y-2">
              <label htmlFor="current-password" className="text-sm font-medium">
                Senha atual
              </label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value)
                  clearPasswordFeedback()
                }}
                required
                autoComplete="current-password"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="new-password" className="text-sm font-medium">
                Nova senha
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value)
                  clearPasswordFeedback()
                }}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirm-password" className="text-sm font-medium">
                Confirmar nova senha
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  clearPasswordFeedback()
                }}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </div>

            <button
              type="submit"
              disabled={
                isUpdatingPassword ||
                !currentPassword ||
                newPassword.length < 8 ||
                !confirmPassword
              }
              className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdatingPassword ? "Alterando..." : "Alterar senha"}
            </button>

            {passwordFeedback && (
              <p role="status" className="text-sm text-green-600">
                {passwordFeedback}
              </p>
            )}

            {passwordError && (
              <p role="alert" className="text-sm text-destructive">
                {passwordError}
              </p>
            )}
          </form>

          <div className="space-y-2 rounded-lg border border-border bg-card p-6">
            <h3 className="font-semibold">E-mail</h3>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="text-xs text-muted-foreground">
              O e-mail não pode ser alterado nesta versão.
            </p>

            <h3 className="pt-3 font-semibold">ID da conta</h3>
            <p className="break-all text-sm">{user.id}</p>
          </div>
        </section>

        <section className="max-w-2xl space-y-6">
          <div>
            <h2 className="text-2xl font-bold">Minhas carteiras</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Gerencie suas carteiras simuladas.
            </p>
          </div>

          <form
            onSubmit={handleConnect}
            className="space-y-4 rounded-lg border border-border bg-card p-6"
          >
            <h3 className="text-lg font-semibold">Conectar carteira</h3>

            <div className="space-y-2">
              <label htmlFor="wallet-name" className="text-sm font-medium">
                Nome da carteira
              </label>
              <input
                id="wallet-name"
                value={walletName}
                onChange={(event) => {
                  setWalletName(event.target.value)
                  clearWalletFeedback()
                }}
                placeholder="Ex.: Minha carteira principal"
                required
                maxLength={50}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="wallet-address" className="text-sm font-medium">
                Endereço da carteira
              </label>
              <input
                id="wallet-address"
                value={walletAddress}
                onChange={(event) => {
                  setWalletAddress(event.target.value)
                  clearWalletFeedback()
                }}
                placeholder="Informe um endereço fictício"
                required
                maxLength={128}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
              />
            </div>

            <button
              type="submit"
              disabled={
                isConnecting || !walletName.trim() || !walletAddress.trim()
              }
              className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isConnecting ? "Conectando..." : "Conectar carteira"}
            </button>

            {walletFeedback && (
              <p role="status" className="text-sm text-green-600">
                {walletFeedback}
              </p>
            )}

            {walletError && (
              <p role="alert" className="text-sm text-destructive">
                {walletError}
              </p>
            )}
          </form>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Carteiras cadastradas</h3>

            {isLoading && (
              <p className="text-sm text-muted-foreground">
                Carregando carteiras...
              </p>
            )}

            {error && !isLoading && (
              <div className="space-y-2">
                <p role="alert" className="text-sm text-destructive">
                  Não foi possível carregar suas carteiras.
                </p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="text-sm font-medium text-primary underline"
                >
                  Tentar novamente
                </button>
              </div>
            )}

            {!isLoading && !error && wallets.length === 0 && (
              <p className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
                Você ainda não possui carteiras cadastradas.
              </p>
            )}

            {!isLoading &&
              !error &&
              wallets.map((wallet) => {
                const isConnected = wallet.status === "connected"
                const isEditing = editingWalletId === wallet.id

                return (
                  <article
                    key={wallet.id}
                    className="space-y-3 rounded-lg border border-border bg-card p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {isEditing ? (
                        <form
                          onSubmit={(event) =>
                            void handleUpdateWallet(event, wallet.id)
                          }
                          className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
                        >
                          <label
                            htmlFor={`wallet-edit-${wallet.id}`}
                            className="sr-only"
                          >
                            Novo nome da carteira
                          </label>
                          <input
                            id={`wallet-edit-${wallet.id}`}
                            value={editingWalletName}
                            onChange={(event) => {
                              setEditingWalletName(event.target.value)
                              clearWalletFeedback()
                            }}
                            maxLength={50}
                            required
                            autoFocus
                            className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
                          />

                          <button
                            type="submit"
                            disabled={
                              isUpdatingWallet || !editingWalletName.trim()
                            }
                            className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isUpdatingWallet ? "Salvando..." : "Salvar"}
                          </button>

                          <button
                            type="button"
                            onClick={handleCancelEditing}
                            disabled={isUpdatingWallet}
                            className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
                          >
                            Cancelar
                          </button>
                        </form>
                      ) : (
                        <h4 className="font-semibold">{wallet.name}</h4>
                      )}

                      <span
                        className={
                          isConnected
                            ? "text-sm text-green-500"
                            : "text-sm text-muted-foreground"
                        }
                      >
                        {isConnected ? "Conectada" : "Desconectada"}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Endereço</p>
                      <p className="break-all text-sm">{wallet.address}</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Saldo</p>
                      <p className="font-medium">{wallet.balance} ETH</p>
                    </div>

                    {!isEditing && isConnected && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleStartEditing(wallet.id, wallet.name)
                          }
                          disabled={isUpdatingWallet || isDisconnecting}
                          className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Editar nome
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDisconnect(wallet.id)}
                          disabled={isDisconnecting || isUpdatingWallet}
                          className="rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isDisconnecting ? "Desconectando..." : "Desconectar"}
                        </button>
                      </div>
                    )}

                    {!isConnected && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteWallet(wallet.id)}
                        disabled={isDeletingWallet}
                        className="rounded-md border border-destructive px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDeletingWallet ? "Excluindo..." : "Excluir carteira"}
                      </button>
                    )}
                  </article>
                )
              })}
          </div>
        </section>
      </main>
    </>
  )
}
