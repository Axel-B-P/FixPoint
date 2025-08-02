"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Car, Wrench, DollarSign, TrendingUp, TrendingDown } from "lucide-react"
import { getDashboardStats } from "@/lib/database"
import { ProximasCitas } from "@/components/dashboard/proximas-citas"


interface DashboardStats {
  totalClientes: number
  totalVehiculos: number
  intervencionesActivas: number
  ingresosMes: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalClientes: 0,
    totalVehiculos: 0,
    intervencionesActivas: 0,
    ingresosMes: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats()
        setStats(data)
      } catch (error) {
        console.error("Error fetching dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const StatCard = ({ title, value, icon: Icon, description, trend }: any) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{loading ? "..." : value}</div>
        {description && (
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            {trend &&
              (trend > 0 ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              ))}
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Resumen general del taller mecánico</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Clientes" value={stats.totalClientes} icon={Users} description="Clientes registrados" />
        <StatCard title="Vehículos" value={stats.totalVehiculos} icon={Car} description="Vehículos en sistema" />
        <StatCard
          title="Intervenciones Activas"
          value={stats.intervencionesActivas}
          icon={Wrench}
          description="En proceso y pendientes"
        />
        <StatCard
          title="Ingresos del Mes"
          value={formatCurrency(stats.ingresosMes)}
          icon={DollarSign}
          description="Facturas pagadas"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Próximas Citas */}
        <div className="lg:col-span-1">
          <ProximasCitas limite={5} />
        </div>

      
      </div>

      {/* Additional Dashboard Content */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Resumen de Actividad Reciente */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
            <CardDescription>Últimas acciones realizadas en el sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Nueva cita programada</p>
                  <p className="text-xs text-muted-foreground">Juan Pérez - Mantenimiento preventivo</p>
                </div>
                <p className="text-xs text-muted-foreground">Hace 2 horas</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Intervención completada</p>
                  <p className="text-xs text-muted-foreground">María González - Cambio de aceite</p>
                </div>
                <p className="text-xs text-muted-foreground">Hace 4 horas</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Alerta de inventario</p>
                  <p className="text-xs text-muted-foreground">Stock bajo: Filtros de aceite</p>
                </div>
                <p className="text-xs text-muted-foreground">Hace 6 horas</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 bg-purple-500 rounded-full" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Factura generada</p>
                  <p className="text-xs text-muted-foreground">Cliente: Carlos Rodríguez - $150.000</p>
                </div>
                <p className="text-xs text-muted-foreground">Hace 1 día</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Métricas Rápidas */}
        <Card>
          <CardHeader>
            <CardTitle>Métricas Rápidas</CardTitle>
            <CardDescription>Indicadores clave de rendimiento</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span>Citas esta semana</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mt-1">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: "75%" }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span>Intervenciones completadas</span>
                  <span className="font-medium">8</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mt-1">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: "67%" }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span>Satisfacción cliente</span>
                  <span className="font-medium">4.8/5</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mt-1">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: "96%" }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-sm">
                  <span>Eficiencia operativa</span>
                  <span className="font-medium">92%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mt-1">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: "92%" }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
