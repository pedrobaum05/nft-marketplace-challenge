
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import type { ConnectWalletInput } from "@/types"
import {
  connectWallet,
  deleteWallet,
  disconnectWallet,
  getWallets,
  updateWallet,
} from "@/services/wallet.service"

const WALLETS_QUERY_KEY = ["wallets"] as const

interface UpdateWalletVariables {
  walletId: string
  name: string
}

export function useWallets() {
  const queryClient = useQueryClient()

  const walletsQuery = useQuery({
    queryKey: WALLETS_QUERY_KEY,
    queryFn: getWallets,
    staleTime: 30 * 1000,
    retry: false,
  })

  const connectMutation = useMutation({
    mutationFn: (input: ConnectWalletInput) => connectWallet(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: WALLETS_QUERY_KEY,
      })
    },
  })

  const disconnectMutation = useMutation({
    mutationFn: (walletId: string) => disconnectWallet(walletId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: WALLETS_QUERY_KEY,
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ walletId, name }: UpdateWalletVariables) =>
      updateWallet(walletId, { name }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: WALLETS_QUERY_KEY,
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (walletId: string) => deleteWallet(walletId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: WALLETS_QUERY_KEY,
      })
    },
  })

  return {
    wallets: walletsQuery.data ?? [],
    isLoading: walletsQuery.isLoading,
    error: walletsQuery.error,
    refetch: walletsQuery.refetch,

    connect: connectMutation.mutateAsync,
    disconnect: disconnectMutation.mutateAsync,
    updateWallet: updateMutation.mutateAsync,
    deleteWallet: deleteMutation.mutateAsync,

    isConnecting: connectMutation.isPending,
    isDisconnecting: disconnectMutation.isPending,
    isUpdatingWallet: updateMutation.isPending,
    isDeletingWallet: deleteMutation.isPending,
  }
}
