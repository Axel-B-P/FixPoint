import { type NextRequest, NextResponse } from "next/server"
import { dbOptimized } from "@/lib/database-optimized"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate =
      searchParams.get("startDate") || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    const endDate = searchParams.get("endDate") || new Date().toISOString().split("T")[0]

    const data = await dbOptimized.getFinancialReport(startDate, endDate)

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=60",
        "Content-Type": "application/json",
      },
    })
  } catch (error) {
    console.error("Financial report error:", error)
    return NextResponse.json({ error: "Error al obtener reporte financiero" }, { status: 500 })
  }
}
