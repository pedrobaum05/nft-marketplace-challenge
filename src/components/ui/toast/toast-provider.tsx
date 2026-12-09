
import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { ToastContainer } from "./toast-container"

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

interface ToastProviderProps {
  children: ReactNode
}

export const ToastContext = createContext<ToastContextValue | null>(null)

const DEFAULT_DURATION = 4000

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(0)
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(
    new Map(),
  )

  const dismissToast = useCallback((id: number) => {
    const timer = timers.current.get(id)

    if (timer !== undefined) {
      clearTimeout(timer)
      timers.current.delete(id)
    }

    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const addToast = useCallback(
    (options: ToastOptions): number => {
      const id = ++nextId.current
      const duration = options.duration ?? DEFAULT_DURATION

      setToasts((current) => [...current, { ...options, id }])

      if (duration > 0) {
        const timer = setTimeout(() => dismissToast(id), duration)
        timers.current.set(id, timer)
      }

      return id
    },
    [dismissToast],
  )

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout)
      timers.current.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={{ addToast, dismissToast }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  )
}
