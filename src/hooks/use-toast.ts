

import { useContext } from "react"

import { ToastContext } from "../components/ui/toast/toast-provider"

export function useToast() {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error(
      "useToast deve ser utilizado dentro de um ToastProvider.",
    )
  }

  return {
    toast: context.addToast,
    dismissToast: context.dismissToast,
  }
}
