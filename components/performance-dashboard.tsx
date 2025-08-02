"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RefreshCw, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface PerformanceMetric {
  operation: string
  totalCalls: number
  averageTime: number
  cacheHitRate: number
}

interface PerformanceSummary {
  totalOperations: number
  averageResponseTime: number
  overallCacheHitRate: number
}

interface PerformanceData {
  report: PerformanceMetric[]
  summary: PerformanceSummary
}

export function PerformanceDashboard() {
  const { toast } = useToast()
  const [data, setData] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchPerformanceData = async (showToast = false) => {
    showToast ? setRefreshing(true) : setLoading(true)

    try {
      const response = await fetch("/api/performance", { cache: "no-store" })
      if (!response.ok) throw new Error("Failed to fetch performance data")

      const performanceData = await response.json()
      setData(performanceData)

      if (showToast) {
        toast({
          title: "Métricas actualizadas",
          description: "Los datos de performance se han actualizado correctamente.",
        })
      }
    } catch (error) {
      console.error("Error fetching performance data:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las métricas de performance.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchPerformanceData()
  }, [])

  const getPerformanceColor = (time: number) => {
    if (time < 50) return "text-green-600"
    if (time < 200) return "text-yellow-600"
    return "text-red-600"
  }

  const getCacheColor = (rate: number) => {
    if (rate > 80) return "text-green-600"
    if (rate > 50) return "text-yellow-600"
    return "text-red-600"
  }

  const getPerformanceBadge = (time: number) => {
    if (time < 50) return <Badge className="bg-green-100 text-green-800">Excelente</Badge>
    if (time < 200) return <Badge className="bg-yellow-100 text-yellow-800">Bueno</Badge>
    return <Badge className="bg-red-100 text-red-800">Lento</Badge>
  }

  const getCacheBadge = (rate: number) => {
    if (rate > 80) return <Badge className="bg-green-100 text-green-800">Alto</Badge>
    if (rate > 50) return <Badge className="bg-yellow-100 text-yellow-800">Medio</Badge>
    return <Badge className="bg-red-100 text-red-800">Bajo</Badge>
  }

  const getTrendIcon = (value: number, threshold: number) => {
    if (value > threshold) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (value < threshold * 0.8) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <Minus className="h-4 w-4 text-yellow-600" />
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
        Cargando métricas de performance...
      </div>
    )
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No hay datos de performance disponibles</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Dashboard de Performance</h2>
          <p className="text-muted-foreground">Monitoreo en tiempo real del rendimiento del sistema</p>
        </div>
        <Button variant="outline" onClick={() => fetchPerformanceData(true)} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          Actualizar
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Operaciones</CardTitle>
            {getTrendIcon(data.summary.totalOperations, 100)}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary.totalOperations.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Consultas procesadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tiempo Promedio</CardTitle>
            {getTrendIcon(100 - data.summary.averageResponseTime, 50)}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPerformanceColor(data.summary.averageResponseTime)}`}>
              {data.summary.averageResponseTime.toFixed(1)}ms
            </div>
            <p className="text-xs text-muted-foreground">Tiempo de respuesta</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cache Hit Rate</CardTitle>
            {getTrendIcon(data.summary.overallCacheHitRate, 70)}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getCacheColor(data.summary.overallCacheHitRate)}`}>
              {data.summary.overallCacheHitRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">Eficiencia del caché</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Métricas Detalladas por Operación</CardTitle>
          <CardDescription>Performance individual de cada endpoint y operación</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.report.length > 0 ? (
              data.report.map((metric) => (
                <div key={metric.operation} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{metric.operation}</h4>
                    <p className="text-sm text-muted-foreground">{metric.totalCalls} llamadas totales</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className={`font-bold ${getPerformanceColor(metric.averageTime)}`}>
                        {metric.averageTime.toFixed(1)}ms
                      </div>
                      <div className="text-xs text-muted-foreground">Tiempo promedio</div>
                    </div>
                    <div className="text-right">
                      <div className={`font-bold ${getCacheColor(metric.cacheHitRate)}`}>
                        {metric.cacheHitRate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">Cache hit</div>
                    </div>
                    <div className="flex flex-col gap-1">
                      {getPerformanceBadge(metric.averageTime)}
                      {getCacheBadge(metric.cacheHitRate)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No hay métricas disponibles aún</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Las métricas aparecerán después de usar la aplicación
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Performance Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Recomendaciones de Optimización</CardTitle>
          <CardDescription>Sugerencias para mejorar el rendimiento</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.summary.averageResponseTime > 200 && (
              <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                <TrendingDown className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <h5 className="font-medium text-red-800">Tiempo de respuesta alto</h5>
                  <p className="text-sm text-red-700">
                    Considera optimizar las consultas SQL o aumentar el TTL del caché
                  </p>
                </div>
              </div>
            )}

            {data.summary.overallCacheHitRate < 50 && (
              <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                <Minus className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h5 className="font-medium text-yellow-800">Cache hit rate bajo</h5>
                  <p className="text-sm text-yellow-700">
                    Revisa la configuración del caché Redis y los TTL de las consultas
                  </p>
                </div>
              </div>
            )}

            {data.summary.averageResponseTime < 100 && data.summary.overallCacheHitRate > 80 && (
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h5 className="font-medium text-green-800">Rendimiento excelente</h5>
                  <p className="text-sm text-green-700">
                    El sistema está funcionando de manera óptima con buen uso del caché
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
