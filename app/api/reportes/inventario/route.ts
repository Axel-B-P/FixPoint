import { type NextRequest, NextResponse } from "next/server"
import { dbOptimized } from "@/lib/database-optimized"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const data = await dbOptimized.getInventoryReport()

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=300",
        "Content-Type": "application/json",
      },
    })
  } catch (error) {
    console.error("Inventory report error:", error)
    return NextResponse.json({ error: "Error al obtener reporte de inventario" }, { status: 500 })
  }
}
