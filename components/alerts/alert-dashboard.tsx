"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import {
  Bell,
  BellRing,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Settings,
  RefreshCw,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { AlertThresholdManager } from "./alert-threshold-manager"
import type { Alert as AlertType, AlertThreshold } from "@/lib/alert-system"

interface AlertDashboardData {
  activeAlerts: AlertType[]
  alertHistory: AlertType[]
  thresholds: AlertThreshold[]
}

export function AlertDashboard() {
  const { toast } = useToast()
  const [data, setData] = useState<AlertDashboardData>({
    activeAlerts: [],
    alertHistory: [],
    thresholds: [],
  })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async (showToast = false) => {
    showToast ? setRefreshing(true) : setLoading(true)

    try {
      const [activeRes, historyRes, thresholdsRes] = await Promise.all([
        fetch("/api/alerts?action=active"),
        fetch("/api/alerts?action=history"),
        fetch("/api/alerts?action=thresholds"),
      ])

      const [activeData, historyData, thresholdsData] = await Promise.all([
        activeRes.json(),
        historyRes.json(),
        thresholdsRes.json(),
      ])

      setData({
        activeAlerts: activeData.alerts || [],
        alertHistory: historyData.alerts || [],
        thresholds: thresholdsData.thresholds || [],
      })

      if (showToast) {
        toast({
          title: "Alertas actualizadas",
          description: "Los datos de alertas se han actualizado correctamente.",
        })
      }
    } catch (error) {
      console.error("Error fetching alert data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las alertas.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const initializeAlerts = async () => {
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "initialize" }),
      })

      await fetchData()
      toast({
        title: "Sistema inicializado",
        description: "Las alertas por defecto han sido configuradas.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo inicializar el sistema de alertas.",
        variant: "destructive",
      })
    }
  }

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "acknowledge", alertId }),
      })

      await fetchData()
      toast({
        title: "Alerta reconocida",
        description: "La alerta ha sido marcada como reconocida.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo reconocer la alerta.",
        variant: "destructive",
      })
    }
  }

  const resolveAlert = async (alertId: string) => {
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve", alertId }),
      })

      await fetchData()
      toast({
        title: "Alerta resuelta",
        description: "La alerta ha sido marcada como resuelta.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo resolver la alerta.",
        variant: "destructive",
      })
    }
  }

  const checkMetrics = async () => {
    setRefreshing(true)
    try {
      const response = await fetch("/api/alerts?action=check")
      const result = await response.json()

      if (result.alerts && result.alerts.length > 0) {
        toast({
          title: `${result.alerts.length} nueva(s) alerta(s)`,
          description: "Se han detectado nuevas alertas de performance.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Sin nuevas alertas",
          description: "Todas las métricas están dentro de los umbrales normales.",
        })
      }

      await fetchData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron verificar las métricas.",
        variant: "destructive",
      })
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200"
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <XCircle className="h-4 w-4" />
      case "high":
        return <AlertTriangle className="h-4 w-4" />
      case "medium":
        return <TrendingDown className="h-4 w-4" />
      case "low":
        return <TrendingUp className="h-4 w-4" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        Cargando sistema de alertas...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BellRing className="h-6 w-6" />
            Sistema de Alertas
          </h2>
          <p className="text-muted-foreground">Monitoreo automático y notificaciones de performance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={checkMetrics} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            Verificar Ahora
          </Button>
          <Button variant="outline" onClick={() => fetchData(true)} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            Actualizar
          </Button>
        </div>
      </div>

      {/* Inicialización */}
      {data.thresholds.length === 0 && (
        <Alert>
          <Settings className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>El sistema de alertas no está configurado. Inicializa con configuración por defecto.</span>
            <Button onClick={initializeAlerts} size="sm">
              Inicializar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alertas Activas</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{data.activeAlerts.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Críticas</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {data.activeAlerts.filter((a) => a.severity === "critical").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Umbrales Activos</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.thresholds.filter((t) => t.enabled).length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Historial (24h)</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                data.alertHistory.filter((a) => new Date(a.timestamp).getTime() > Date.now() - 24 * 60 * 60 * 1000)
                  .length
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Alertas Activas ({data.activeAlerts.length})</TabsTrigger>
          <TabsTrigger value="history">Historial ({data.alertHistory.length})</TabsTrigger>
          <TabsTrigger value="settings">Configuración ({data.thresholds.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {data.activeAlerts.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Sin alertas activas</h3>
                <p className="text-muted-foreground text-center">
                  Todas las métricas están funcionando dentro de los parámetros normales.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {data.activeAlerts.map((alert) => (
                <Card key={alert.id} className="border-l-4 border-l-red-500">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(alert.severity)}
                        <div>
                          <CardTitle className="text-base">{alert.message}</CardTitle>
                          <CardDescription>{new Date(alert.timestamp).toLocaleString("es-ES")}</CardDescription>
                        </div>
                      </div>
                      <Badge className={getSeverityColor(alert.severity)}>{alert.severity.toUpperCase()}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">
                        Valor actual: <strong>{alert.currentValue.toFixed(2)}</strong> | Umbral:{" "}
                        <strong>{alert.thresholdValue}</strong>
                      </div>
                      <div className="flex gap-2">
                        {!alert.acknowledged && (
                          <Button size="sm" variant="outline" onClick={() => acknowledgeAlert(alert.id)}>
                            Reconocer
                          </Button>
                        )}
                        <Button size="sm" onClick={() => resolveAlert(alert.id)}>
                          Resolver
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Historial de Alertas</CardTitle>
              <CardDescription>Registro completo de todas las alertas generadas</CardDescription>
            </CardHeader>
            <CardContent>
              {data.alertHistory.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No hay historial de alertas</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.alertHistory.slice(0, 20).map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getSeverityIcon(alert.severity)}
                        <div>
                          <div className="font-medium">{alert.message}</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(alert.timestamp).toLocaleString("es-ES")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getSeverityColor(alert.severity)} size="sm">
                          {alert.severity}
                        </Badge>
                        {alert.resolvedAt && (
                          <Badge variant="outline" size="sm">
                            Resuelta
                          </Badge>
                        )}
                        {alert.acknowledged && !alert.resolvedAt && (
                          <Badge variant="secondary" size="sm">
                            Reconocida
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings">
          <AlertThresholdManager thresholds={data.thresholds} onUpdate={fetchData} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
