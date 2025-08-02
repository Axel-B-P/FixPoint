import { type NextRequest, NextResponse } from "next/server"
import { alertSystem } from "@/lib/alert-system"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action")

    switch (action) {
      case "active":
        const activeAlerts = await alertSystem.getActiveAlerts()
        return NextResponse.json({ alerts: activeAlerts })

      case "history":
        const thresholdId = searchParams.get("thresholdId")
        const history = await alertSystem.getAlertHistory(thresholdId || undefined)
        return NextResponse.json({ alerts: history })

      case "thresholds":
        const thresholds = await alertSystem.getThresholds()
        return NextResponse.json({ thresholds })

      case "check":
        const newAlerts = await alertSystem.checkMetrics()
        return NextResponse.json({ alerts: newAlerts })

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Alerts API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, ...data } = body

    switch (action) {
      case "acknowledge":
        await alertSystem.acknowledgeAlert(data.alertId)
        return NextResponse.json({ success: true })

      case "resolve":
        await alertSystem.resolveAlert(data.alertId)
        return NextResponse.json({ success: true })

      case "update_threshold":
        await alertSystem.updateThreshold(data.threshold)
        return NextResponse.json({ success: true })

      case "delete_threshold":
        await alertSystem.deleteThreshold(data.thresholdId)
        return NextResponse.json({ success: true })

      case "initialize":
        await alertSystem.initializeThresholds()
        return NextResponse.json({ success: true })

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Alerts API POST error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
