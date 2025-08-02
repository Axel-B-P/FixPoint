import { createClient } from "@supabase/supabase-js"
import { redis } from "./redis"
import { performanceMonitor } from "./performance-monitor"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

interface QueryOptions {
  useCache?: boolean
  cacheTTL?: number
  cacheKey?: string
}

class DatabaseOptimized {
  private async executeWithCache<T>(
    operation: string,
    queryFn: () => Promise<T>,
    options: QueryOptions = {},
  ): Promise<T> {
    const timer = performanceMonitor.startTimer(operation)
    const { useCache = true, cacheTTL = 300, cacheKey } = options

    // Intentar obtener del caché primero
    if (useCache && cacheKey) {
      const cached = await redis.get<T>(cacheKey)
      if (cached) {
        timer.end(true) // Cache hit
        return cached
      }
    }

    // Ejecutar consulta
    const result = await queryFn()

    // Guardar en caché
    if (useCache && cacheKey && result) {
      await redis.set(cacheKey, result, { ttl: cacheTTL })
    }

    timer.end(false) // Cache miss
    return result
  }

  async getFinancialReport(startDate: string, endDate: string) {
    const cacheKey = `financial:${startDate}:${endDate}`

    return this.executeWithCache(
      "financial_report",
      async () => {
        // Consulta optimizada con índices
        const { data: facturas } = await supabase
          .from("facturas")
          .select("fecha, total, estado")
          .gte("fecha", startDate)
          .lte("fecha", endDate)
          .eq("estado", "Pagada")
          .order("fecha")

        const { data: gastos } = await supabase
          .from("gastos")
          .select("fecha, monto, categoria")
          .gte("fecha", startDate)
          .lte("fecha", endDate)
          .order("fecha")

        return { facturas: facturas || [], gastos: gastos || [] }
      },
      { cacheKey, cacheTTL: 1800 },
    )
  }

  async getServicesReport(startDate: string, endDate: string) {
    const cacheKey = `services:${startDate}:${endDate}`

    return this.executeWithCache(
      "services_report",
      async () => {
        const { data } = await supabase
          .from("intervenciones")
          .select("fecha_inicio, estado, mecanico, costo")
          .gte("fecha_inicio", startDate)
          .lte("fecha_inicio", endDate)
          .order("fecha_inicio")

        return data || []
      },
      { cacheKey, cacheTTL: 900 },
    )
  }

  async getClientsReport(startDate: string, endDate: string) {
    const cacheKey = `clients:${startDate}:${endDate}`

    return this.executeWithCache(
      "clients_report",
      async () => {
        const { data: clientes } = await supabase
          .from("clientes")
          .select("created_at, nombre")
          .gte("created_at", startDate)
          .lte("created_at", endDate)
          .order("created_at")

        const { data: facturas } = await supabase
          .from("facturas")
          .select("cliente_id, total, fecha")
          .gte("fecha", startDate)
          .lte("fecha", endDate)
          .eq("estado", "Pagada")

        return { clientes: clientes || [], facturas: facturas || [] }
      },
      { cacheKey, cacheTTL: 1200 },
    )
  }

  async getInventoryReport() {
    const cacheKey = "inventory:current"

    return this.executeWithCache(
      "inventory_report",
      async () => {
        // Simulación de datos de inventario
        return [
          { categoria: "Repuestos", valor: 150000, stock: 45, rotacion: 2.3 },
          { categoria: "Herramientas", valor: 80000, stock: 23, rotacion: 1.8 },
          { categoria: "Lubricantes", valor: 35000, stock: 67, rotacion: 3.1 },
          { categoria: "Filtros", valor: 25000, stock: 89, rotacion: 2.7 },
        ]
      },
      { cacheKey, cacheTTL: 3600 },
    )
  }

  // Invalidar caché cuando se actualizan datos
  async invalidateCache(type: "all" | "financial" | "services" | "clients" | "inventory") {
    switch (type) {
      case "all":
        await redis.invalidateReports()
        break
      case "financial":
        await redis.invalidatePattern("reportes:financial")
        break
      case "services":
        await redis.invalidatePattern("reportes:services")
        break
      case "clients":
        await redis.invalidatePattern("reportes:clients")
        break
      case "inventory":
        await redis.del("inventory:current", { prefix: "reportes" })
        break
    }
  }
}

export const dbOptimized = new DatabaseOptimized()
