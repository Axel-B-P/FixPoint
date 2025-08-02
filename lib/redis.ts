import { kv } from "@vercel/kv"

interface CacheOptions {
  ttl?: number
  prefix?: string
}

class RedisCache {
  private defaultTTL = 300 // 5 minutos por defecto

  private getKey(key: string, prefix?: string): string {
    const basePrefix = "taller_mecanico"
    if (prefix) {
      return `${basePrefix}:${prefix}:${key}`
    }
    return `${basePrefix}:${key}`
  }

  async get<T>(key: string, options?: CacheOptions): Promise<T | null> {
    try {
      const fullKey = this.getKey(key, options?.prefix)
      const value = await kv.get<T>(fullKey)
      return value
    } catch (error) {
      console.error("Redis GET error:", error)
      return null
    }
  }

  async set<T>(key: string, value: T, options?: CacheOptions): Promise<boolean> {
    try {
      const fullKey = this.getKey(key, options?.prefix)
      const ttl = options?.ttl || this.defaultTTL

      await kv.setex(fullKey, ttl, JSON.stringify(value))
      return true
    } catch (error) {
      console.error("Redis SET error:", error)
      return false
    }
  }

  async del(key: string, options?: CacheOptions): Promise<boolean> {
    try {
      const fullKey = this.getKey(key, options?.prefix)
      await kv.del(fullKey)
      return true
    } catch (error) {
      console.error("Redis DEL error:", error)
      return false
    }
  }

  async invalidatePattern(pattern: string): Promise<void> {
    try {
      // Para Upstash, necesitamos usar scan para encontrar claves
      const keys = await kv.keys(`taller_mecanico:${pattern}*`)
      if (keys.length > 0) {
        await kv.del(...keys)
      }
    } catch (error) {
      console.error("Redis INVALIDATE error:", error)
    }
  }

  // Métodos específicos para caché de reportes
  async cacheReportData(reportType: string, dateRange: string, data: any): Promise<void> {
    const key = `${reportType}:${dateRange}`
    await this.set(key, data, {
      ttl: 1800, // 30 minutos para reportes
      prefix: "reportes",
    })
  }

  async getCachedReportData<T>(reportType: string, dateRange: string): Promise<T | null> {
    const key = `${reportType}:${dateRange}`
    return await this.get<T>(key, { prefix: "reportes" })
  }

  async invalidateReports(): Promise<void> {
    await this.invalidatePattern("reportes")
  }
}

export const redis = new RedisCache()
