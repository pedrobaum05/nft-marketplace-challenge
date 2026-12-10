
import { createContext } from "react"

export type ToastVariant = "success" | "error" | "info"

export interface ToastOptions {
  message: string
  variant: ToastVariant
  duration?: number
}

export interface Toast extends ToastOptions {
  id: number
}

interface ToastContextValue {
  addToast: (options: ToastOptions) => number
  dismissToast: (id: number) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
