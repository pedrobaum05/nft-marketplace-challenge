
import { Outlet } from "@tanstack/react-router"

import { useSocketEvents } from "@/hooks/use-socket-events"

export function RootLayout() {
  useSocketEvents()

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="border-t border-border px-8 py-4 text-center text-sm text-muted-foreground">
        NFT MarketPlace v2.0.0
      </footer>
    </div>
  )
}
