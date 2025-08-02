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

// Nuevos tipos para citas e inventario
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

export interface AlertaInventario {
  id: string
  item_id: number
  tipo: "critico" | "bajo" | "normal" | "exceso"
  mensaje: string
  fecha_creacion: string
  item?: ItemInventario
}
