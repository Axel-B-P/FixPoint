import type { ReactNode } from "react"

/**
 * Generic container for dashboard pages.
 * - Adds consistent spacing and structure for dashboard content.
 */
export function DashboardLayout({ children }: { children: ReactNode }) {
  return <div className="space-y-6">{children}</div>
}

export default DashboardLayout
