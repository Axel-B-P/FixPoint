import { redis } from "./redis"
import { performanceMonitor } from "./performance-monitor"

export interface AlertThreshold {
  id: string
  name: string
  metric: "response_time" | "cache_hit_rate" | "error_rate" | "total_operations"
  operator: "greater_than" | "less_than" | "equals"
  value: number
  severity: "low" | "medium" | "high" | "critical"
  enabled: boolean
  channels: AlertChannel[]
  cooldown: number // minutos entre alertas del mismo tipo
  description?: string
}

export interface AlertChannel {
  type: "toast" | "email" | "webhook" | "browser"
  config: Record<string, any>
  enabled: boolean
}

export interface Alert {
  id: string
  thresholdId: string
  metric: string
  currentValue: number
  thresholdValue: number
  severity: "low" | "medium" | "high" | "critical"
  message: string
  timestamp: Date
  acknowledged: boolean
  resolvedAt?: Date
}

class AlertSystem {
  private readonly ALERT_KEY = "alerts"
  private readonly THRESHOLD_KEY = "alert_thresholds"
  private readonly ALERT_HISTORY_KEY = "alert_history"

  // Umbrales por defecto
  private defaultThresholds: AlertThreshold[] = [
    {
      id: "response_time_high",
      name: "Tiempo de Respuesta Alto",
      metric: "response_time",
      operator: "greater_than",
      value: 500,
      severity: "high",
      enabled: true,
      channels: [{ type: "toast", config: {}, enabled: true }],
      cooldown: 5,
      description: "Se activa cuando el tiempo promedio de respuesta supera los 500ms",
    },
    {
      id: "response_time_critical",
      name: "Tiempo de Respuesta Crítico",
      metric: "response_time",
      operator: "greater_than",
      value: 1000,
      severity: "critical",
      enabled: true,
      channels: [
        { type: "toast", config: {}, enabled: true },
        { type: "browser", config: {}, enabled: true },
      ],
      cooldown: 2,
      description: "Se activa cuando el tiempo promedio de respuesta supera 1 segundo",
    },
    {
      id: "cache_hit_low",
      name: "Cache Hit Rate Bajo",
      metric: "cache_hit_rate",
      operator: "less_than",
      value: 50,
      severity: "medium",
      enabled: true,
      channels: [{ type: "toast", config: {}, enabled: true }],
      cooldown: 10,
      description: "Se activa cuando el cache hit rate es menor al 50%",
    },
    {
      id: "cache_hit_critical",
      name: "Cache Hit Rate Crítico",
      metric: "cache_hit_rate",
      operator: "less_than",
      value: 20,
      severity: "critical",
      enabled: true,
      channels: [
        { type: "toast", config: {}, enabled: true },
        { type: "browser", config: {}, enabled: true },
      ],
      cooldown: 5,
      description: "Se activa cuando el cache hit rate es menor al 20%",
    },
  ]

  async initializeThresholds(): Promise<void> {
    const existing = await this.getThresholds()
    if (existing.length === 0) {
      await redis.set(this.THRESHOLD_KEY, this.defaultThresholds, { ttl: 0 }) // Sin expiración
    }
  }

  async getThresholds(): Promise<AlertThreshold[]> {
    const thresholds = await redis.get<AlertThreshold[]>(this.THRESHOLD_KEY)
    return thresholds || []
  }

  async updateThreshold(threshold: AlertThreshold): Promise<void> {
    const thresholds = await this.getThresholds()
    const index = thresholds.findIndex((t) => t.id === threshold.id)

    if (index >= 0) {
      thresholds[index] = threshold
    } else {
      thresholds.push(threshold)
    }

    await redis.set(this.THRESHOLD_KEY, thresholds, { ttl: 0 })
  }

  async deleteThreshold(thresholdId: string): Promise<void> {
    const thresholds = await this.getThresholds()
    const filtered = thresholds.filter((t) => t.id !== thresholdId)
    await redis.set(this.THRESHOLD_KEY, filtered, { ttl: 0 })
  }

  async checkMetrics(): Promise<Alert[]> {
    const thresholds = await this.getThresholds()
    const enabledThresholds = thresholds.filter((t) => t.enabled)

    if (enabledThresholds.length === 0) return []

    const performanceReport = performanceMonitor.getPerformanceReport()
    const summary = this.calculateSummary(performanceReport)

    const alerts: Alert[] = []

    for (const threshold of enabledThresholds) {
      const currentValue = this.getMetricValue(summary, threshold.metric)
      const shouldAlert = this.evaluateThreshold(currentValue, threshold)

      if (shouldAlert) {
        const lastAlert = await this.getLastAlert(threshold.id)
        const cooldownExpired = this.isCooldownExpired(lastAlert, threshold.cooldown)

        if (cooldownExpired) {
          const alert = await this.createAlert(threshold, currentValue)
          alerts.push(alert)
          await this.saveAlert(alert)
          await this.sendNotifications(alert, threshold.channels)
        }
      }
    }

    return alerts
  }

  private calculateSummary(report: any[]) {
    if (report.length === 0) {
      return {
        response_time: 0,
        cache_hit_rate: 0,
        error_rate: 0,
        total_operations: 0,
      }
    }

    const totalCalls = report.reduce((sum, r) => sum + r.totalCalls, 0)
    const avgTime = report.reduce((sum, r) => sum + r.averageTime * r.totalCalls, 0) / totalCalls
    const avgCacheHit = report.reduce((sum, r) => sum + r.cacheHitRate * r.totalCalls, 0) / totalCalls

    return {
      response_time: avgTime,
      cache_hit_rate: avgCacheHit,
      error_rate: 0, // Por implementar
      total_operations: totalCalls,
    }
  }

  private getMetricValue(summary: any, metric: string): number {
    return summary[metric] || 0
  }

  private evaluateThreshold(currentValue: number, threshold: AlertThreshold): boolean {
    switch (threshold.operator) {
      case "greater_than":
        return currentValue > threshold.value
      case "less_than":
        return currentValue < threshold.value
      case "equals":
        return currentValue === threshold.value
      default:
        return false
    }
  }

  private async getLastAlert(thresholdId: string): Promise<Alert | null> {
    const alerts = await redis.get<Alert[]>(`${this.ALERT_HISTORY_KEY}:${thresholdId}`)
    if (!alerts || alerts.length === 0) return null
    return alerts[alerts.length - 1]
  }

  private isCooldownExpired(lastAlert: Alert | null, cooldownMinutes: number): boolean {
    if (!lastAlert) return true

    const cooldownMs = cooldownMinutes * 60 * 1000
    const timeSinceLastAlert = Date.now() - new Date(lastAlert.timestamp).getTime()

    return timeSinceLastAlert > cooldownMs
  }

  private async createAlert(threshold: AlertThreshold, currentValue: number): Promise<Alert> {
    return {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      thresholdId: threshold.id,
      metric: threshold.metric,
      currentValue,
      thresholdValue: threshold.value,
      severity: threshold.severity,
      message: this.generateAlertMessage(threshold, currentValue),
      timestamp: new Date(),
      acknowledged: false,
    }
  }

  private generateAlertMessage(threshold: AlertThreshold, currentValue: number): string {
    const metricNames = {
      response_time: "Tiempo de respuesta",
      cache_hit_rate: "Cache hit rate",
      error_rate: "Tasa de errores",
      total_operations: "Total de operaciones",
    }

    const metricName = metricNames[threshold.metric] || threshold.metric
    const unit = threshold.metric === "response_time" ? "ms" : threshold.metric === "cache_hit_rate" ? "%" : ""

    return `${metricName} ${threshold.operator === "greater_than" ? "superó" : "bajó de"} el umbral: ${currentValue.toFixed(1)}${unit} (límite: ${threshold.value}${unit})`
  }

  private async saveAlert(alert: Alert): Promise<void> {
    // Guardar en historial específico del threshold
    const historyKey = `${this.ALERT_HISTORY_KEY}:${alert.thresholdId}`
    const history = (await redis.get<Alert[]>(historyKey)) || []
    history.push(alert)

    // Mantener solo los últimos 50 alerts por threshold
    if (history.length > 50) {
      history.splice(0, history.length - 50)
    }

    await redis.set(historyKey, history, { ttl: 86400 * 7 }) // 7 días

    // Guardar en lista de alerts activos
    const activeAlerts = (await redis.get<Alert[]>(this.ALERT_KEY)) || []
    activeAlerts.push(alert)
    await redis.set(this.ALERT_KEY, activeAlerts, { ttl: 3600 }) // 1 hora
  }

  private async sendNotifications(alert: Alert, channels: AlertChannel[]): Promise<void> {
    for (const channel of channels.filter((c) => c.enabled)) {
      try {
        await this.sendNotification(alert, channel)
      } catch (error) {
        console.error(`Error sending notification via ${channel.type}:`, error)
      }
    }
  }

  private async sendNotification(alert: Alert, channel: AlertChannel): Promise<void> {
    switch (channel.type) {
      case "toast":
        // Las notificaciones toast se manejan en el frontend
        break
      case "browser":
        // Las notificaciones del navegador se manejan en el frontend
        break
      case "email":
        // Por implementar: integración con servicio de email
        console.log("Email notification:", alert.message)
        break
      case "webhook":
        // Por implementar: llamada a webhook
        console.log("Webhook notification:", alert.message)
        break
    }
  }

  async getActiveAlerts(): Promise<Alert[]> {
    const alerts = (await redis.get<Alert[]>(this.ALERT_KEY)) || []
    return alerts.filter((a) => !a.acknowledged && !a.resolvedAt)
  }

  async acknowledgeAlert(alertId: string): Promise<void> {
    const alerts = (await redis.get<Alert[]>(this.ALERT_KEY)) || []
    const alert = alerts.find((a) => a.id === alertId)

    if (alert) {
      alert.acknowledged = true
      await redis.set(this.ALERT_KEY, alerts, { ttl: 3600 })
    }
  }

  async resolveAlert(alertId: string): Promise<void> {
    const alerts = (await redis.get<Alert[]>(this.ALERT_KEY)) || []
    const alert = alerts.find((a) => a.id === alertId)

    if (alert) {
      alert.resolvedAt = new Date()
      await redis.set(this.ALERT_KEY, alerts, { ttl: 3600 })
    }
  }

  async getAlertHistory(thresholdId?: string): Promise<Alert[]> {
    if (thresholdId) {
      const history = await redis.get<Alert[]>(`${this.ALERT_HISTORY_KEY}:${thresholdId}`)
      return history || []
    }

    // Obtener historial de todos los thresholds
    const thresholds = await this.getThresholds()
    const allHistory: Alert[] = []

    for (const threshold of thresholds) {
      const history = (await redis.get<Alert[]>(`${this.ALERT_HISTORY_KEY}:${threshold.id}`)) || []
      allHistory.push(...history)
    }

    return allHistory.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }
}

export const alertSystem = new AlertSystem()
