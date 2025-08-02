import { type NextRequest, NextResponse } from "next/server"
import { performanceMonitor } from "@/lib/performance-monitor"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const report = performanceMonitor.getPerformanceReport()
    const summary = performanceMonitor.getGeneralStats()

    return NextResponse.json(
      {
        report,
        summary,
      },
      {
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Content-Type": "application/json",
        },
      },
    )
  } catch (error) {
    console.error("Performance API error:", error)
    return NextResponse.json({ error: "Error al obtener métricas de performance" }, { status: 500 })
  }
}
