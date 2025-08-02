"use server"

import { revalidatePath } from "next/cache"
import {
  createCliente,
  createVehiculo,
  createIntervencion,
  createGasto,
  createFactura,
  updateCliente,
  updateVehiculo,
  deleteCliente,
  deleteVehiculo,
} from "./database"

// Actions para Clientes
export async function createClienteAction(formData: FormData) {
  try {
    const cliente = {
      nombre: formData.get("nombre") as string,
      apellido: formData.get("apellido") as string,
      telefono: formData.get("telefono") as string,
      email: formData.get("email") as string,
      direccion: formData.get("direccion") as string,
    }

    await createCliente(cliente)
    revalidatePath("/dashboard/clientes")

    return { success: true, message: "Cliente creado exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al crear cliente" }
  }
}

export async function updateClienteAction(id: number, formData: FormData) {
  try {
    const cliente = {
      nombre: formData.get("nombre") as string,
      apellido: formData.get("apellido") as string,
      telefono: formData.get("telefono") as string,
      email: formData.get("email") as string,
      direccion: formData.get("direccion") as string,
    }

    await updateCliente(id, cliente)
    revalidatePath("/dashboard/clientes")

    return { success: true, message: "Cliente actualizado exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al actualizar cliente" }
  }
}

export async function deleteClienteAction(id: number) {
  try {
    await deleteCliente(id)
    revalidatePath("/dashboard/clientes")

    return { success: true, message: "Cliente eliminado exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al eliminar cliente" }
  }
}

// Actions para Vehículos
export async function createVehiculoAction(formData: FormData) {
  try {
    const vehiculo = {
      cliente_id: Number.parseInt(formData.get("cliente_id") as string),
      marca: formData.get("marca") as string,
      modelo: formData.get("modelo") as string,
      año: Number.parseInt(formData.get("año") as string),
      placa: formData.get("placa") as string,
      color: formData.get("color") as string,
      kilometraje: Number.parseInt(formData.get("kilometraje") as string),
    }

    await createVehiculo(vehiculo)
    revalidatePath("/dashboard/vehiculos")

    return { success: true, message: "Vehículo registrado exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al registrar vehículo" }
  }
}

export async function updateVehiculoAction(id: number, formData: FormData) {
  try {
    const vehiculo = {
      cliente_id: Number.parseInt(formData.get("cliente_id") as string),
      marca: formData.get("marca") as string,
      modelo: formData.get("modelo") as string,
      año: Number.parseInt(formData.get("año") as string),
      placa: formData.get("placa") as string,
      color: formData.get("color") as string,
      kilometraje: Number.parseInt(formData.get("kilometraje") as string),
    }

    await updateVehiculo(id, vehiculo)
    revalidatePath("/dashboard/vehiculos")

    return { success: true, message: "Vehículo actualizado exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al actualizar vehículo" }
  }
}

export async function deleteVehiculoAction(id: number) {
  try {
    await deleteVehiculo(id)
    revalidatePath("/dashboard/vehiculos")

    return { success: true, message: "Vehículo eliminado exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al eliminar vehículo" }
  }
}

// Actions para Intervenciones
export async function createIntervencionAction(formData: FormData) {
  try {
    const intervencion = {
      vehiculo_id: Number.parseInt(formData.get("vehiculo_id") as string),
      descripcion: formData.get("descripcion") as string,
      estado: formData.get("estado") as "Pendiente" | "En Proceso" | "Completado",
      fecha_inicio: formData.get("fecha_inicio") as string,
      fecha_fin: (formData.get("fecha_fin") as string) || undefined,
      costo: Number.parseFloat(formData.get("costo") as string),
      mecanico: formData.get("mecanico") as string,
    }

    await createIntervencion(intervencion)
    revalidatePath("/dashboard/intervenciones")

    return { success: true, message: "Intervención registrada exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al registrar intervención" }
  }
}

// Actions para Gastos
export async function createGastoAction(formData: FormData) {
  try {
    const gasto = {
      descripcion: formData.get("descripcion") as string,
      monto: Number.parseFloat(formData.get("monto") as string),
      categoria: formData.get("categoria") as string,
      fecha: formData.get("fecha") as string,
    }

    await createGasto(gasto)
    revalidatePath("/dashboard/gastos")

    return { success: true, message: "Gasto registrado exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al registrar gasto" }
  }
}

// Actions para Facturas
export async function createFacturaAction(formData: FormData) {
  try {
    const factura = {
      cliente_id: Number.parseInt(formData.get("cliente_id") as string),
      numero_factura: formData.get("numero_factura") as string,
      fecha: formData.get("fecha") as string,
      subtotal: Number.parseFloat(formData.get("subtotal") as string),
      impuestos: Number.parseFloat(formData.get("impuestos") as string),
      total: Number.parseFloat(formData.get("total") as string),
      estado: formData.get("estado") as "Pendiente" | "Pagada" | "Vencida",
    }

    await createFactura(factura)
    revalidatePath("/dashboard/facturacion")

    return { success: true, message: "Factura generada exitosamente" }
  } catch (error) {
    return { success: false, message: "Error al generar factura" }
  }
}
