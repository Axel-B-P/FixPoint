import { supabase } from "./supabase"

// Tipos de datos
export interface Cliente {
  id?: number
  nombre: string
  apellido: string
  telefono: string
  email: string
  direccion: string
  created_at?: string
}

export interface Vehiculo {
  id?: number
  cliente_id: number
  marca: string
  modelo: string
  año: number
  placa: string
  color: string
  kilometraje: number
  created_at?: string
  cliente?: {
    nombre: string
    apellido: string
  }
}

export interface Intervencion {
  id?: number
  vehiculo_id: number
  descripcion: string
  estado: "Pendiente" | "En Proceso" | "Completado"
  fecha_inicio: string
  fecha_fin?: string
  costo: number
  mecanico: string
  created_at?: string
  vehiculo?: {
    marca: string
    modelo: string
    placa: string
    cliente: {
      nombre: string
      apellido: string
    }
  }
}

export interface Gasto {
  id?: number
  descripcion: string
  monto: number
  categoria: string
  fecha: string
  created_at?: string
}

export interface Factura {
  id?: number
  cliente_id: number
  numero_factura: string
  fecha: string
  subtotal: number
  impuestos: number
  total: number
  estado: "Pendiente" | "Pagada" | "Vencida"
  created_at?: string
  cliente?: {
    nombre: string
    apellido: string
  }
}

export interface Cita {
  id?: number
  cliente_id: number
  vehiculo_id: number
  fecha: string
  hora: string
  descripcion: string
  estado: "Programada" | "Confirmada" | "En Proceso" | "Completada" | "Cancelada"
  mecanico?: string
  notas?: string
  created_at?: string
  cliente?: {
    nombre: string
    apellido: string
    telefono: string
  }
  vehiculo?: {
    marca: string
    modelo: string
    placa: string
  }
}

export interface ItemInventario {
  id?: number
  nombre: string
  categoria: string
  stock_actual: number
  stock_minimo: number
  stock_maximo: number
  precio_unitario: number
  proveedor?: string
  ubicacion?: string
  created_at?: string
  updated_at?: string
}

// Funciones para Clientes
export async function getClientes() {
  const { data, error } = await supabase.from("clientes").select("*").order("nombre")

  if (error) {
    console.error("Error fetching clientes:", error)
    throw error
  }
  return data
}

export async function createCliente(cliente: Omit<Cliente, "id" | "created_at">) {
  const { data, error } = await supabase.from("clientes").insert([cliente]).select()

  if (error) {
    console.error("Error creating cliente:", error)
    throw error
  }
  return data[0]
}

export async function updateCliente(id: number, cliente: Partial<Cliente>) {
  const { data, error } = await supabase.from("clientes").update(cliente).eq("id", id).select()

  if (error) {
    console.error("Error updating cliente:", error)
    throw error
  }
  return data[0]
}

export async function deleteCliente(id: number) {
  const { error } = await supabase.from("clientes").delete().eq("id", id)

  if (error) {
    console.error("Error deleting cliente:", error)
    throw error
  }
}

// Funciones para Vehículos
export async function getVehiculos() {
  const { data, error } = await supabase
    .from("vehiculos")
    .select(`
      *,
      cliente:clientes(nombre, apellido)
    `)
    .order("marca")

  if (error) {
    console.error("Error fetching vehiculos:", error)
    throw error
  }
  return data
}

export async function createVehiculo(vehiculo: Omit<Vehiculo, "id" | "created_at">) {
  const { data, error } = await supabase.from("vehiculos").insert([vehiculo]).select()

  if (error) {
    console.error("Error creating vehiculo:", error)
    throw error
  }
  return data[0]
}

export async function updateVehiculo(id: number, vehiculo: Partial<Vehiculo>) {
  const { data, error } = await supabase.from("vehiculos").update(vehiculo).eq("id", id).select()

  if (error) {
    console.error("Error updating vehiculo:", error)
    throw error
  }
  return data[0]
}

export async function deleteVehiculo(id: number) {
  const { error } = await supabase.from("vehiculos").delete().eq("id", id)

  if (error) {
    console.error("Error deleting vehiculo:", error)
    throw error
  }
}

// Funciones para Intervenciones
export async function getIntervenciones() {
  const { data, error } = await supabase
    .from("intervenciones")
    .select(`
      *,
      vehiculo:vehiculos(marca, modelo, placa, cliente:clientes(nombre, apellido))
    `)
    .order("fecha_inicio", { ascending: false })

  if (error) {
    console.error("Error fetching intervenciones:", error)
    throw error
  }
  return data
}

export async function createIntervencion(intervencion: Omit<Intervencion, "id" | "created_at">) {
  const { data, error } = await supabase.from("intervenciones").insert([intervencion]).select()

  if (error) {
    console.error("Error creating intervencion:", error)
    throw error
  }
  return data[0]
}

export async function updateIntervencion(id: number, intervencion: Partial<Intervencion>) {
  const { data, error } = await supabase.from("intervenciones").update(intervencion).eq("id", id).select()

  if (error) {
    console.error("Error updating intervencion:", error)
    throw error
  }
  return data[0]
}

export async function deleteIntervencion(id: number) {
  const { error } = await supabase.from("intervenciones").delete().eq("id", id)

  if (error) {
    console.error("Error deleting intervencion:", error)
    throw error
  }
}

// Funciones para Gastos
export async function getGastos() {
  const { data, error } = await supabase.from("gastos").select("*").order("fecha", { ascending: false })

  if (error) {
    console.error("Error fetching gastos:", error)
    throw error
  }
  return data
}

export async function createGasto(gasto: Omit<Gasto, "id" | "created_at">) {
  const { data, error } = await supabase.from("gastos").insert([gasto]).select()

  if (error) {
    console.error("Error creating gasto:", error)
    throw error
  }
  return data[0]
}

export async function updateGasto(id: number, gasto: Partial<Gasto>) {
  const { data, error } = await supabase.from("gastos").update(gasto).eq("id", id).select()

  if (error) {
    console.error("Error updating gasto:", error)
    throw error
  }
  return data[0]
}

export async function deleteGasto(id: number) {
  const { error } = await supabase.from("gastos").delete().eq("id", id)

  if (error) {
    console.error("Error deleting gasto:", error)
    throw error
  }
}

// Funciones para Facturas
export async function getFacturas() {
  const { data, error } = await supabase
    .from("facturas")
    .select(`
      *,
      cliente:clientes(nombre, apellido)
    `)
    .order("fecha", { ascending: false })

  if (error) {
    console.error("Error fetching facturas:", error)
    throw error
  }
  return data
}

export async function createFactura(factura: Omit<Factura, "id" | "created_at">) {
  const { data, error } = await supabase.from("facturas").insert([factura]).select()

  if (error) {
    console.error("Error creating factura:", error)
    throw error
  }
  return data[0]
}

export async function updateFactura(id: number, factura: Partial<Factura>) {
  const { data, error } = await supabase.from("facturas").update(factura).eq("id", id).select()

  if (error) {
    console.error("Error updating factura:", error)
    throw error
  }
  return data[0]
}

export async function deleteFactura(id: number) {
  const { error } = await supabase.from("facturas").delete().eq("id", id)

  if (error) {
    console.error("Error deleting factura:", error)
    throw error
  }
}

// ============ FUNCIONES PARA CITAS ============

export async function getCitas() {
  const { data, error } = await supabase
    .from("citas")
    .select(`
      *,
      cliente:clientes(nombre, apellido, telefono),
      vehiculo:vehiculos(marca, modelo, placa)
    `)
    .order("fecha", { ascending: true })
    .order("hora", { ascending: true })

  if (error) {
    console.error("Error fetching citas:", error)
    throw error
  }
  return data
}

export async function getProximasCitas(limite = 5) {
  const hoy = new Date().toISOString().split("T")[0]

  const { data, error } = await supabase
    .from("citas")
    .select(`
      *,
      clientes (
        nombre,
        telefono
      ),
      vehiculos (
        marca,
        modelo,
        patente
      )
    `)
    .gte("fecha", hoy)
    .in("estado", ["Programada", "Confirmada"])
    .order("fecha", { ascending: true })
    .limit(limite)

  if (error) {
    console.error("Error fetching próximas citas:", error)
    throw error
  }

  return data
}

export async function createCita(cita: Omit<Cita, "id" | "created_at">) {
  const { data, error } = await supabase.from("citas").insert([cita]).select()

  if (error) {
    console.error("Error creating cita:", error)
    throw error
  }
  return data[0]
}

export async function updateCita(id: number, cita: Partial<Cita>) {
  const { data, error } = await supabase.from("citas").update(cita).eq("id", id).select()

  if (error) {
    console.error("Error updating cita:", error)
    throw error
  }
  return data[0]
}

export async function deleteCita(id: number) {
  const { error } = await supabase.from("citas").delete().eq("id", id)

  if (error) {
    console.error("Error deleting cita:", error)
    throw error
  }
}

// ============ FUNCIONES PARA INVENTARIO ============

export async function getInventario() {
  const { data, error } = await supabase.from("inventario").select("*").order("categoria").order("nombre")

  if (error) {
    console.error("Error fetching inventario:", error)
    throw error
  }
  return data
}

export async function getAlertasInventario() {
  const { data, error } = await supabase
    .from("inventario")
    .select("*")
    .or("stock_actual.lte.stock_minimo,stock_actual.eq.0")
    .order("stock_actual", { ascending: true })

  if (error) {
    console.error("Error fetching alertas inventario:", error)
    return []
  }

  // Procesar alertas
  const alertas =
    data
      ?.map((item) => {
        let tipo: "critico" | "bajo" | "normal" = "normal"
        let mensaje = ""

        if (item.stock_actual === 0) {
          tipo = "critico"
          mensaje = `Sin stock: ${item.nombre}`
        } else if (item.stock_actual <= item.stock_minimo * 0.5) {
          tipo = "critico"
          mensaje = `Stock crítico: ${item.nombre} - ${item.stock_actual} unidades`
        } else if (item.stock_actual <= item.stock_minimo) {
          tipo = "bajo"
          mensaje = `Stock bajo: ${item.nombre} - ${item.stock_actual} unidades`
        }

        return {
          id: `alert-${item.id}`,
          item_id: item.id,
          tipo,
          mensaje,
          fecha_creacion: new Date().toISOString(),
          item,
        }
      })
      .filter((alerta) => alerta.tipo !== "normal") || []

  return alertas
}

export async function createItemInventario(item: Omit<ItemInventario, "id" | "created_at" | "updated_at">) {
  const { data, error } = await supabase.from("inventario").insert([item]).select()

  if (error) {
    console.error("Error creating item inventario:", error)
    throw error
  }
  return data[0]
}

export async function updateItemInventario(id: number, item: Partial<ItemInventario>) {
  const { data, error } = await supabase
    .from("inventario")
    .update({ ...item, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()

  if (error) {
    console.error("Error updating item inventario:", error)
    throw error
  }
  return data[0]
}

export async function deleteItemInventario(id: number) {
  const { error } = await supabase.from("inventario").delete().eq("id", id)

  if (error) {
    console.error("Error deleting item inventario:", error)
    throw error
  }
}

// Función para obtener estadísticas del dashboard
export async function getDashboardStats() {
  try {
    const [clientesResult, vehiculosResult, intervencionesResult, facturasResult] = await Promise.all([
      supabase.from("clientes").select("id", { count: "exact" }),
      supabase.from("vehiculos").select("id", { count: "exact" }),
      supabase.from("intervenciones").select("id", { count: "exact" }).neq("estado", "Completado"),
      supabase.from("facturas").select("total").eq("estado", "Pagada"),
    ])

    const totalIngresos = facturasResult.data?.reduce((sum, item) => sum + (item.total || 0), 0) || 0

    return {
      totalClientes: clientesResult.count || 0,
      totalVehiculos: vehiculosResult.count || 0,
      intervencionesActivas: intervencionesResult.count || 0,
      ingresosMes: totalIngresos,
    }
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return {
      totalClientes: 0,
      totalVehiculos: 0,
      intervencionesActivas: 0,
      ingresosMes: 0,
    }
  }
}

// Función para obtener el historial de intervenciones de un vehículo
export async function getVehiculoHistorial(vehiculoId: number) {
  const { data, error } = await supabase
    .from("intervenciones")
    .select("*")
    .eq("vehiculo_id", vehiculoId)
    .order("fecha_inicio", { ascending: false })

  if (error) {
    console.error("Error fetching vehiculo historial:", error)
    throw error
  }
  return data
}

// ============ FUNCIONES PARA REPORTES ============

// ---------- Reportes Financieros ----------
export async function getReportesFinancieros(fechaInicio?: string, fechaFin?: string) {
  const start = fechaInicio ? new Date(fechaInicio) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const end = fechaFin ? new Date(fechaFin) : new Date()

  const isoStart = start.toISOString().slice(0, 10)
  const isoEnd = end.toISOString().slice(0, 10)

  try {
    const { data: facturas, error: facturasError } = await supabase
      .from("facturas")
      .select("fecha, total, subtotal, impuestos")
      .eq("estado", "Pagada")
      .gte("fecha", isoStart)
      .lte("fecha", isoEnd)
      .order("fecha")

    if (facturasError) throw facturasError

    const { data: gastos, error: gastosError } = await supabase
      .from("gastos")
      .select("fecha, monto, categoria")
      .gte("fecha", isoStart)
      .lte("fecha", isoEnd)
      .order("fecha")

    if (gastosError) throw gastosError

    const { data: intervenciones, error: intervencionesError } = await supabase
      .from("intervenciones")
      .select("fecha_inicio, costo, descripcion")
      .eq("estado", "Completado")
      .gte("fecha_inicio", isoStart)
      .lte("fecha_inicio", isoEnd)
      .order("fecha_inicio")

    if (intervencionesError) throw intervencionesError

    return {
      facturas: facturas || [],
      gastos: gastos || [],
      intervenciones: intervenciones || [],
    }
  } catch (error) {
    console.error("Error fetching reportes financieros:", error)
    return { facturas: [], gastos: [], intervenciones: [] }
  }
}

export async function getReportesServicios(fechaInicio: string, fechaFin: string) {
  try {
    const { data: intervenciones, error: intervencionesError } = await supabase
      .from("intervenciones")
      .select("fecha_inicio, mecanico, descripcion, estado, costo")
      .gte("fecha_inicio", fechaInicio)
      .lte("fecha_inicio", fechaFin)
      .order("fecha_inicio")

    if (intervencionesError) throw intervencionesError

    return {
      intervenciones: intervenciones || [],
    }
  } catch (error) {
    console.error("Error fetching reportes servicios:", error)
    return {
      intervenciones: [],
    }
  }
}

export async function getReportesClientes(fechaInicio: string, fechaFin: string) {
  try {
    const { data: clientesNuevos, error: clientesError } = await supabase
      .from("clientes")
      .select("created_at, nombre, apellido")
      .gte("created_at", fechaInicio)
      .lte("created_at", fechaFin)
      .order("created_at")

    if (clientesError) throw clientesError

    const { data: facturasPorCliente, error: facturasError } = await supabase
      .from("facturas")
      .select(`
        cliente_id,
        total,
        fecha,
        cliente:clientes(nombre, apellido)
      `)
      .eq("estado", "Pagada")
      .gte("fecha", fechaInicio)
      .lte("fecha", fechaFin)

    if (facturasError) throw facturasError

    return {
      clientesNuevos: clientesNuevos || [],
      facturasPorCliente: facturasPorCliente || [],
    }
  } catch (error) {
    console.error("Error fetching reportes clientes:", error)
    return {
      clientesNuevos: [],
      facturasPorCliente: [],
    }
  }
}

export async function getReportesInventario() {
  try {
    return {
      inventario: [
        { categoria: "Aceites", valor: 450000, stock: 85, rotacion: 4.2 },
        { categoria: "Filtros", valor: 320000, stock: 120, rotacion: 3.8 },
        { categoria: "Frenos", valor: 680000, stock: 65, rotacion: 5.1 },
        { categoria: "Suspensión", valor: 890000, stock: 45, rotacion: 2.9 },
        { categoria: "Eléctrico", valor: 560000, stock: 78, rotacion: 3.5 },
      ],
    }
  } catch (error) {
    console.error("Error fetching reportes inventario:", error)
    return {
      inventario: [],
    }
  }
}

export function procesarDatosMensuales(datos: any[], campoFecha: string, campoValor: string) {
  const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]

  const datosPorMes = meses.map((mes) => ({ mes, valor: 0 }))

  datos.forEach((item) => {
    const fecha = new Date(item[campoFecha])
    const mesIndex = fecha.getMonth()
    datosPorMes[mesIndex].valor += item[campoValor] || 0
  })

  return datosPorMes
}

export function agruparPorCategoria(datos: any[], campoCategoria: string, campoValor: string) {
  const agrupados: { [key: string]: number } = {}

  datos.forEach((item) => {
    const categoria = item[campoCategoria] || "Otros"
    agrupados[categoria] = (agrupados[categoria] || 0) + (item[campoValor] || 0)
  })

  return Object.entries(agrupados).map(([categoria, valor]) => ({
    categoria,
    valor,
  }))
}
