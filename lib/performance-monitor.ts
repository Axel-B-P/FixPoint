interface PerformanceMetric {
  operation: string
  duration: number
  cacheHit: boolean
  timestamp: Date
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = []
  private maxMetrics = 1000

  startTimer(operation: string) {
    return {
      operation,
      startTime: performance.now(),
      end: (cacheHit = false) => {
        const duration = performance.now() - this.startTime
        this.addMetric({
          operation,
          duration,
          cacheHit,
          timestamp: new Date(),
        })
        return duration
      },
    }
  }

  private addMetric(metric: PerformanceMetric) {
    this.metrics.push(metric)

    // Mantener solo las últimas métricas
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics)
    }
  }

  getMetrics(operation?: string) {
    if (operation) {
      return this.metrics.filter((m) => m.operation === operation)
    }
    return this.metrics
  }

  getAverageTime(operation: string) {
    const operationMetrics = this.getMetrics(operation)
    if (operationMetrics.length === 0) return 0

    const total = operationMetrics.reduce((sum, m) => sum + m.duration, 0)
    return total / operationMetrics.length
  }

  getCacheHitRate(operation: string) {
    const operationMetrics = this.getMetrics(operation)
    if (operationMetrics.length === 0) return 0

    const cacheHits = operationMetrics.filter((m) => m.cacheHit).length
    return (cacheHits / operationMetrics.length) * 100
  }

  getPerformanceReport() {
    const operations = [...new Set(this.metrics.map((m) => m.operation))]

    return operations.map((operation) => ({
      operation,
      totalCalls: this.getMetrics(operation).length,
      averageTime: Math.round(this.getAverageTime(operation) * 100) / 100,
      cacheHitRate: Math.round(this.getCacheHitRate(operation) * 100) / 100,
    }))
  }

  logPerformanceReport() {
    const report = this.getPerformanceReport()
    console.table(report)
  }

  // Limpiar métricas antiguas (más de 1 hora)
  cleanOldMetrics() {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
    this.metrics = this.metrics.filter((m) => m.timestamp > oneHourAgo)
  }

  // Obtener estadísticas generales
  getGeneralStats() {
    if (this.metrics.length === 0) {
      return {
        totalOperations: 0,
        averageResponseTime: 0,
        overallCacheHitRate: 0,
      }
    }

    const totalOperations = this.metrics.length
    const totalTime = this.metrics.reduce((sum, m) => sum + m.duration, 0)
    const averageResponseTime = totalTime / totalOperations
    const cacheHits = this.metrics.filter((m) => m.cacheHit).length
    const overallCacheHitRate = (cacheHits / totalOperations) * 100

    return {
      totalOperations,
      averageResponseTime: Math.round(averageResponseTime * 100) / 100,
      overallCacheHitRate: Math.round(overallCacheHitRate * 100) / 100,
    }
  }
}

export const performanceMonitor = new PerformanceMonitor()

// Limpiar métricas cada hora
setInterval(
  () => {
    performanceMonitor.cleanOldMetrics()
  },
  60 * 60 * 1000,
)

// Hook para monitorear performance en componentes React
export function usePerformanceMonitor(operation: string) {
  const startTimer = () => performanceMonitor.startTimer(operation)

  return {
    startTimer,
    getMetrics: () => performanceMonitor.getMetrics(operation),
    getAverageTime: () => performanceMonitor.getAverageTime(operation),
    getCacheHitRate: () => performanceMonitor.getCacheHitRate(operation),
  }
}
