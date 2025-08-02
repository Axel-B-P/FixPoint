import { type NextRequest, NextResponse } from "next/server"
import { alertSystem } from "@/lib/alert-system"

export const runtime = "nodejs"

// Endpoint para monitoreo automático (llamado por cron job o QStash)
export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación (opcional)
    const authHeader = request.headers.get("authorization")
    const expectedToken = process.env.MONITORING_TOKEN || "default-token"

    if (authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Ejecutar verificación de métricas
    const alerts = await alertSystem.checkMetrics()

    return NextResponse.json({
      success: true,
      alertsTriggered: alerts.length,
      alerts: alerts.map((a) => ({
        id: a.id,
        severity: a.severity,
        message: a.message,
        timestamp: a.timestamp,
      })),
    })
  } catch (error) {
    console.error("Alert monitoring error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
