"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Download, RefreshCw } from "lucide-react"
import { DatePickerWithRange } from "@/components/date-range-picker"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  LineChart,
  Line,
  Legend,
} from "recharts"
import { format, subDays, startOfMonth, endOfMonth } from "date-fns"
import { useToast } from "@/hooks/use-toast"

const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8", "#82CA9D"]

interface DateRange {
  from: Date
  to: Date
}

interface ApiFinancieros {
  facturas: { fecha: string; total: number }[]
  gastos: { fecha: string; monto: number }[]
  intervenciones: { fecha_inicio: string; costo: number }[]
}

interface DatosFinancierosMes {
  mes: string
  ingresos: number
  gastos: number
  beneficio: number
  margen: number
}

interface ApiServicios {
  intervenciones: {
    mecanico: string
    estado: "Completado" | "En Proceso" | "Pendiente"
  }[]
}

interface DatosServiciosMecanico {
  mecanico: string
  completados: number
  enProceso: number
  pendientes: number
  total: number
}

interface ApiClientes {
  clientesNuevos: { created_at: string }[]
  facturasPorCliente: { fecha: string; total: number }[]
}

interface DatosClientesMes {
  mes: string
  nuevosClientes: number
  totalFacturado: number
}

interface ReporteInventario {
  categoria: string
  valor: number
  stock: number
  rotacion: number
}

export default function ReportesPage() {
  const { toast } = useToast()

  /* ---------- estado ---------- */
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [dateRange, setDateRange] = useState<DateRange>({
    from: startOfMonth(new Date()),
    to: endOfMonth(new Date()),
  })

  const [apiFinancieros, setApiFinancieros] = useState<ApiFinancieros | null>(null)
  const [apiServicios, setApiServicios] = useState<ApiServicios | null>(null)
  const [apiClientes, setApiClientes] = useState<ApiClientes | null>(null)
  const [reportesInventario, setReportesInventario] = useState<ReporteInventario[]>([])

  /* ---------- helpers ---------- */
  const fetchJSON = useCallback(async (url: string) => {
    try {
      const res = await fetch(url, { cache: "no-store" })
      if (!res.ok) throw new Error(res.statusText)
      return res.json()
    } catch (error) {
      console.error(`Error fetching ${url}:`, error)
      // Retornar datos por defecto en caso de error
      if (url.includes("financieros")) {
        return { facturas: [], gastos: [], intervenciones: [] }
      } else if (url.includes("servicios")) {
        return { intervenciones: [] }
      } else if (url.includes("clientes")) {
        return { clientesNuevos: [], facturasPorCliente: [] }
      } else if (url.includes("inventario")) {
        return { inventario: [] }
      }
      return {}
    }
  }, [])

  const cargarDatos = useCallback(
    async (mostrarToast = false) => {
      mostrarToast ? setRefreshing(true) : setLoading(true)

      try {
        const inicio = format(dateRange.from, "yyyy-MM-dd")
        const fin = format(dateRange.to, "yyyy-MM-dd")

        const [financieros, servicios, clientes, inventario] = await Promise.all([
          fetchJSON(`/api/reportes/financieros?inicio=${inicio}&fin=${fin}`),
          fetchJSON(`/api/reportes/servicios?inicio=${inicio}&fin=${fin}`),
          fetchJSON(`/api/reportes/clientes?inicio=${inicio}&fin=${fin}`),
          fetchJSON("/api/reportes/inventario"),
        ])

        setApiFinancieros(financieros || { facturas: [], gastos: [], intervenciones: [] })
        setApiServicios(servicios || { intervenciones: [] })
        setApiClientes(clientes || { clientesNuevos: [], facturasPorCliente: [] })
        setReportesInventario(inventario?.inventario || [])

        if (mostrarToast) {
          toast({
            title: "Datos actualizados",
            description: "Los reportes se han actualizado correctamente.",
          })
        }
      } catch (error) {
        console.error("Error cargando reportes:", error)
        toast({
          title: "Error",
          description: "No se pudieron cargar los reportes.",
          variant: "destructive",
        })

        // Establecer datos por defecto en caso de error
        setApiFinancieros({ facturas: [], gastos: [], intervenciones: [] })
        setApiServicios({ intervenciones: [] })
        setApiClientes({ clientesNuevos: [], facturasPorCliente: [] })
        setReportesInventario([])
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [dateRange, fetchJSON, toast],
  )

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  /* ---------- transformación de datos financieros ---------- */
  const { financierosMensuales, totalesFinancieros } = useMemo(() => {
    if (!apiFinancieros || !apiFinancieros.facturas || !apiFinancieros.gastos)
      return {
        financierosMensuales: [] as DatosFinancierosMes[],
        totalesFinancieros: { ingresos: 0, gastos: 0, beneficio: 0 },
      }

    // Inicializar estructura
    const base: DatosFinancierosMes[] = MESES.map((mes) => ({
      mes,
      ingresos: 0,
      gastos: 0,
      beneficio: 0,
      margen: 0,
    }))

    // Sumar ingresos (facturas) - verificar que sea array
    if (Array.isArray(apiFinancieros.facturas)) {
      apiFinancieros.facturas.forEach((f) => {
        if (f && f.fecha && typeof f.total === "number") {
          const m = new Date(f.fecha).getMonth()
          if (m >= 0 && m < 12) {
            base[m].ingresos += f.total
          }
        }
      })
    }

    // Sumar gastos - verificar que sea array
    if (Array.isArray(apiFinancieros.gastos)) {
      apiFinancieros.gastos.forEach((g) => {
        if (g && g.fecha && typeof g.monto === "number") {
          const m = new Date(g.fecha).getMonth()
          if (m >= 0 && m < 12) {
            base[m].gastos += g.monto
          }
        }
      })
    }

    // Calcular beneficio y margen
    base.forEach((b) => {
      b.beneficio = b.ingresos - b.gastos
      b.margen = b.ingresos > 0 ? (b.beneficio / b.ingresos) * 100 : 0
    })

    const totales = base.reduce(
      (acc, cur) => ({
        ingresos: acc.ingresos + cur.ingresos,
        gastos: acc.gastos + cur.gastos,
        beneficio: acc.beneficio + cur.beneficio,
      }),
      { ingresos: 0, gastos: 0, beneficio: 0 },
    )

    return { financierosMensuales: base, totalesFinancieros: totales }
  }, [apiFinancieros])

  /* ---------- transformación de datos de servicios ---------- */
  const { serviciosPorMecanico, serviciosPorEstado } = useMemo(() => {
    if (!apiServicios || !Array.isArray(apiServicios.intervenciones))
      return {
        serviciosPorMecanico: [] as DatosServiciosMecanico[],
        serviciosPorEstado: { completados: 0, enProceso: 0, pendientes: 0 },
      }

    // Agrupar por mecánico
    const mecanicos: { [key: string]: DatosServiciosMecanico } = {}

    apiServicios.intervenciones.forEach((intervencion) => {
      if (!intervencion) return

      const mecanico = intervencion.mecanico || "Sin asignar"

      if (!mecanicos[mecanico]) {
        mecanicos[mecanico] = {
          mecanico,
          completados: 0,
          enProceso: 0,
          pendientes: 0,
          total: 0,
        }
      }

      switch (intervencion.estado) {
        case "Completado":
          mecanicos[mecanico].completados++
          break
        case "En Proceso":
          mecanicos[mecanico].enProceso++
          break
        case "Pendiente":
          mecanicos[mecanico].pendientes++
          break
      }

      mecanicos[mecanico].total++
    })

    const serviciosPorMecanico = Object.values(mecanicos)

    // Calcular totales por estado
    const serviciosPorEstado = serviciosPorMecanico.reduce(
      (acc, curr) => ({
        completados: acc.completados + curr.completados,
        enProceso: acc.enProceso + curr.enProceso,
        pendientes: acc.pendientes + curr.pendientes,
      }),
      { completados: 0, enProceso: 0, pendientes: 0 },
    )

    return { serviciosPorMecanico, serviciosPorEstado }
  }, [apiServicios])

  /* ---------- transformación de datos de clientes ---------- */
  const clientesMensuales = useMemo(() => {
    if (!apiClientes || !Array.isArray(apiClientes.clientesNuevos) || !Array.isArray(apiClientes.facturasPorCliente))
      return [] as DatosClientesMes[]

    const base: DatosClientesMes[] = MESES.map((mes) => ({
      mes,
      nuevosClientes: 0,
      totalFacturado: 0,
    }))

    // Contar clientes nuevos por mes
    apiClientes.clientesNuevos.forEach((cliente) => {
      if (cliente && cliente.created_at) {
        const m = new Date(cliente.created_at).getMonth()
        if (m >= 0 && m < 12) {
          base[m].nuevosClientes++
        }
      }
    })

    // Sumar facturación por mes
    apiClientes.facturasPorCliente.forEach((factura) => {
      if (factura && factura.fecha && typeof factura.total === "number") {
        const m = new Date(factura.fecha).getMonth()
        if (m >= 0 && m < 12) {
          base[m].totalFacturado += factura.total
        }
      }
    })

    return base
  }, [apiClientes])

  /* ---------- datos para gráficos de servicios ---------- */
  const datosEstadoServicios = [
    { name: "Completados", value: serviciosPorEstado.completados, color: "#00C49F" },
    { name: "En Proceso", value: serviciosPorEstado.enProceso, color: "#FFBB28" },
    { name: "Pendientes", value: serviciosPorEstado.pendientes, color: "#FF8042" },
  ]

  /* ---------- quick helpers UI ---------- */
  const quickRange = (days: number) => {
    setDateRange({ from: subDays(new Date(), days), to: new Date() })
  }

  const exportarPDF = () =>
    toast({
      title: "Próximamente",
      description: "La exportación a PDF estará disponible pronto.",
    })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
        Cargando reportes...
      </div>
    )
  }

  /* ---------- render ---------- */
  return (
    <div className="space-y-6">
      {/* Encabezado y controles */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reportes</h1>
          <p className="text-muted-foreground">Análisis detallado del rendimiento del taller</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => quickRange(7)}>
              7 días
            </Button>
            <Button variant="outline" size="sm" onClick={() => quickRange(30)}>
              30 días
            </Button>
            <Button variant="outline" size="sm" onClick={() => quickRange(90)}>
              90 días
            </Button>
          </div>

          <DatePickerWithRange date={dateRange} setDate={setDateRange} />

          <Button variant="outline" size="sm" onClick={() => cargarDatos(true)} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            Actualizar
          </Button>

          <Button variant="outline" size="sm" onClick={exportarPDF}>
            <Download className="h-4 w-4 mr-2" />
            Exportar PDF
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="financieros" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="financieros">Financieros</TabsTrigger>
          <TabsTrigger value="servicios">Servicios</TabsTrigger>
          <TabsTrigger value="clientes">Clientes</TabsTrigger>
          <TabsTrigger value="inventario">Inventario</TabsTrigger>
        </TabsList>

        {/* TAB FINANCIEROS */}
        <TabsContent value="financieros" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                label: "Ingresos Totales",
                valor: totalesFinancieros.ingresos,
                color: "text-green-600",
              },
              {
                label: "Gastos Totales",
                valor: totalesFinancieros.gastos,
                color: "text-red-600",
              },
              {
                label: "Beneficio Neto",
                valor: totalesFinancieros.beneficio,
                color: totalesFinancieros.beneficio >= 0 ? "text-green-600" : "text-red-600",
              },
            ].map((k) => (
              <Card key={k.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{k.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${k.color}`}>${k.valor.toLocaleString("es-AR")}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Evolución Financiera Mensual</CardTitle>
                <CardDescription>Ingresos, gastos y beneficio por mes</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    ingresos: { label: "Ingresos", color: "#00C49F" },
                    gastos: { label: "Gastos", color: "#FF8042" },
                    beneficio: { label: "Beneficio", color: "#0088FE" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={financierosMensuales}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis tickFormatter={(v) => `$${v.toLocaleString()}`} />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent formatter={(v: number) => [`$${v.toLocaleString("es-AR")}`, ""]} />
                        }
                      />
                      <Legend />
                      <Bar dataKey="ingresos" fill="#00C49F" name="Ingresos" />
                      <Bar dataKey="gastos" fill="#FF8042" name="Gastos" />
                      <Bar dataKey="beneficio" fill="#0088FE" name="Beneficio" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Margen de Beneficio</CardTitle>
                <CardDescription>Porcentaje de margen por mes</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    margen: { label: "Margen %", color: "#8884D8" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={financierosMensuales}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis tickFormatter={(v) => `${v}%`} />
                      <ChartTooltip
                        content={<ChartTooltipContent formatter={(v: number) => [`${v.toFixed(1)}%`, "Margen"]} />}
                      />
                      <Line type="monotone" dataKey="margen" stroke="#8884D8" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB SERVICIOS */}
        <TabsContent value="servicios" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Servicios</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {serviciosPorEstado.completados + serviciosPorEstado.enProceso + serviciosPorEstado.pendientes}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{serviciosPorEstado.completados}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{serviciosPorEstado.pendientes}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Servicios por Mecánico</CardTitle>
                <CardDescription>Distribución de servicios por mecánico</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    total: { label: "Total", color: "#0088FE" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={serviciosPorMecanico} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="mecanico" type="category" width={100} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="total" fill="#0088FE" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Estado de Servicios</CardTitle>
                <CardDescription>Distribución por estado</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    completados: { label: "Completados", color: "#00C49F" },
                    enProceso: { label: "En Proceso", color: "#FFBB28" },
                    pendientes: { label: "Pendientes", color: "#FF8042" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={datosEstadoServicios}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {datosEstadoServicios.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Detalle por Mecánico</CardTitle>
              <CardDescription>Servicios completados, en proceso y pendientes</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  completados: { label: "Completados", color: "#00C49F" },
                  enProceso: { label: "En Proceso", color: "#FFBB28" },
                  pendientes: { label: "Pendientes", color: "#FF8042" },
                }}
                className="h-[400px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={serviciosPorMecanico}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mecanico" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Legend />
                    <Bar dataKey="completados" stackId="a" fill="#00C49F" name="Completados" />
                    <Bar dataKey="enProceso" stackId="a" fill="#FFBB28" name="En Proceso" />
                    <Bar dataKey="pendientes" stackId="a" fill="#FF8042" name="Pendientes" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB CLIENTES */}
        <TabsContent value="clientes" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Clientes Nuevos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  {clientesMensuales.reduce((acc, curr) => acc + curr.nuevosClientes, 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Facturación Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  ${clientesMensuales.reduce((acc, curr) => acc + curr.totalFacturado, 0).toLocaleString("es-AR")}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Promedio por Cliente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  $
                  {(
                    clientesMensuales.reduce((acc, curr) => acc + curr.totalFacturado, 0) /
                    Math.max(
                      clientesMensuales.reduce((acc, curr) => acc + curr.nuevosClientes, 0),
                      1,
                    )
                  ).toLocaleString("es-AR")}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Nuevos Clientes por Mes</CardTitle>
                <CardDescription>Crecimiento de la base de clientes</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    nuevosClientes: { label: "Nuevos Clientes", color: "#0088FE" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={clientesMensuales}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        type="monotone"
                        dataKey="nuevosClientes"
                        stroke="#0088FE"
                        fill="#0088FE"
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Facturación por Mes</CardTitle>
                <CardDescription>Total facturado mensualmente</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    totalFacturado: { label: "Total Facturado", color: "#00C49F" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={clientesMensuales}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mes" />
                      <YAxis tickFormatter={(value) => `$${value.toLocaleString()}`} />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value: number) => [`$${value.toLocaleString("es-AR")}`, "Facturado"]}
                          />
                        }
                      />
                      <Bar dataKey="totalFacturado" fill="#00C49F" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB INVENTARIO */}
        <TabsContent value="inventario" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">
                  ${reportesInventario.reduce((acc, curr) => acc + curr.valor, 0).toLocaleString("es-AR")}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {reportesInventario.reduce((acc, curr) => acc + curr.stock, 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rotación Promedio</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">
                  {(
                    reportesInventario.reduce((acc, curr) => acc + curr.rotacion, 0) /
                    Math.max(reportesInventario.length, 1)
                  ).toFixed(1)}
                  x
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Valor del Inventario por Categoría</CardTitle>
                <CardDescription>Distribución del valor del stock</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    valor: { label: "Valor", color: "#8884D8" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reportesInventario}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ categoria, percent }) => `${categoria} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="valor"
                      >
                        {reportesInventario.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            formatter={(value: number) => [`$${value.toLocaleString("es-AR")}`, "Valor"]}
                          />
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stock por Categoría</CardTitle>
                <CardDescription>Cantidad de items en stock</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    stock: { label: "Stock", color: "#82CA9D" },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportesInventario}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="categoria" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="stock" fill="#82CA9D" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Índice de Rotación</CardTitle>
              <CardDescription>Velocidad de rotación del inventario por categoría</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  rotacion: { label: "Rotación", color: "#FF8042" },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={reportesInventario}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="categoria" />
                    <YAxis />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent formatter={(value: number) => [`${value.toFixed(2)}x`, "Rotación"]} />
                      }
                    />
                    <Line type="monotone" dataKey="rotacion" stroke="#FF8042" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
