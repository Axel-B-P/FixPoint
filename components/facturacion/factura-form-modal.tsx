"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Plus, Save, Trash, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { createFactura, getClientes } from "@/lib/database"

interface FacturaFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

interface ItemFactura {
  id: number
  descripcion: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export function FacturaFormModal({ open, onOpenChange, onSuccess }: FacturaFormModalProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [clientes, setClientes] = useState<any[]>([])

  // Estado para el formulario
  const [formData, setFormData] = useState({
    cliente_id: "",
    fecha: "",
    estado: "Pendiente" as "Pendiente" | "Pagada" | "Vencida",
  })

  // Estado para los items de la factura
  const [items, setItems] = useState<ItemFactura[]>([])
  const [newItem, setNewItem] = useState({
    descripcion: "",
    cantidad: 1,
    precioUnitario: 0,
  })

  // Calcular total de la factura
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)
  const impuestos = subtotal * 0.16 // 16% de impuestos
  const total = subtotal + impuestos

  // Cargar clientes al abrir el modal
  useEffect(() => {
    if (open) {
      loadClientes()
    }
  }, [open])

  const loadClientes = async () => {
    try {
      const clientesData = await getClientes()
      setClientes(clientesData)
    } catch (error) {
      console.error("Error loading clientes:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los clientes.",
        variant: "destructive",
      })
    }
  }

  // Manejar cambios en los inputs del formulario principal
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  // Manejar cambios en los selects
  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  // Manejar cambios en los inputs del nuevo item
  const handleNewItemChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setNewItem({
      ...newItem,
      [name]: name === "descripcion" ? value : Number.parseFloat(value) || 0,
    })
  }

  // Añadir un nuevo item a la factura
  const handleAddItem = () => {
    if (!newItem.descripcion || newItem.cantidad <= 0 || newItem.precioUnitario <= 0) {
      return
    }

    const subtotal = newItem.cantidad * newItem.precioUnitario
    setItems([
      ...items,
      {
        id: Date.now(),
        descripcion: newItem.descripcion,
        cantidad: newItem.cantidad,
        precioUnitario: newItem.precioUnitario,
        subtotal,
      },
    ])

    // Resetear el formulario de nuevo item
    setNewItem({
      descripcion: "",
      cantidad: 1,
      precioUnitario: 0,
    })
  }

  // Eliminar un item de la factura
  const handleRemoveItem = (id: number) => {
    setItems(items.filter((item) => item.id !== id))
  }

  // Manejar envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validar que haya al menos un item
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Debe agregar al menos un item a la factura",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      // Generar número de factura único
      const numeroFactura = `FAC-${Date.now()}`

      const facturaData = {
        cliente_id: Number.parseInt(formData.cliente_id),
        numero_factura: numeroFactura,
        fecha: formData.fecha,
        subtotal: subtotal,
        impuestos: impuestos,
        total: total,
        estado: formData.estado,
      }

      const result = await createFactura(facturaData)

      // Mostrar notificación de éxito
      toast({
        title: "Factura generada",
        description: `La factura ${numeroFactura} por $${total.toFixed(2)} ha sido generada exitosamente.`,
      })

      // Cerrar el modal y resetear el formulario
      onOpenChange(false)
      setFormData({
        cliente_id: "",
        fecha: "",
        estado: "Pendiente",
      })
      setItems([])

      // Llamar al callback de éxito si existe
      if (onSuccess) {
        onSuccess()
      }

      // Refrescar la página
      router.refresh()
    } catch (error) {
      console.error("Error al crear factura:", error)
      toast({
        title: "Error",
        description: "No se pudo generar la factura. Inténtelo de nuevo.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Generar Nueva Factura</DialogTitle>
          <DialogDescription>Complete el formulario con los datos de la factura.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Información del Cliente */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Información General</h3>

              <div className="space-y-2">
                <Label htmlFor="cliente_id">Cliente *</Label>
                <Select
                  value={formData.cliente_id}
                  onValueChange={(value) => handleSelectChange("cliente_id", value)}
                  required
                >
                  <SelectTrigger id="cliente_id">
                    <SelectValue placeholder="Seleccionar cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clientes.map((cliente) => (
                      <SelectItem key={cliente.id} value={cliente.id.toString()}>
                        {cliente.nombre} {cliente.apellido}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fecha">Fecha de Emisión *</Label>
                  <Input
                    id="fecha"
                    name="fecha"
                    type="date"
                    value={formData.fecha}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="estado">Estado *</Label>
                  <Select
                    value={formData.estado}
                    onValueChange={(value) => handleSelectChange("estado", value)}
                    required
                  >
                    <SelectTrigger id="estado">
                      <SelectValue placeholder="Seleccionar estado" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pendiente">Pendiente</SelectItem>
                      <SelectItem value="Pagada">Pagada</SelectItem>
                      <SelectItem value="Vencida">Vencida</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Detalle de Items */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Detalle de Items</h3>

              <div className="space-y-4">
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <Label htmlFor="descripcion">Descripción</Label>
                    <Input
                      id="descripcion"
                      name="descripcion"
                      placeholder="Servicio o producto"
                      value={newItem.descripcion}
                      onChange={handleNewItemChange}
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="cantidad">Cantidad</Label>
                    <Input
                      id="cantidad"
                      name="cantidad"
                      type="number"
                      min="1"
                      step="1"
                      value={newItem.cantidad}
                      onChange={handleNewItemChange}
                    />
                  </div>
                  <div className="col-span-3">
                    <Label htmlFor="precioUnitario">Precio ($)</Label>
                    <Input
                      id="precioUnitario"
                      name="precioUnitario"
                      type="number"
                      min="0"
                      step="0.01"
                      value={newItem.precioUnitario}
                      onChange={handleNewItemChange}
                    />
                  </div>
                  <div className="col-span-1 flex items-end">
                    <Button type="button" size="sm" onClick={handleAddItem} className="w-full">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Descripción</TableHead>
                        <TableHead className="text-right">Cantidad</TableHead>
                        <TableHead className="text-right">Precio</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.length > 0 ? (
                        items.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.descripcion}</TableCell>
                            <TableCell className="text-right">{item.cantidad}</TableCell>
                            <TableCell className="text-right">${item.precioUnitario.toFixed(2)}</TableCell>
                            <TableCell className="text-right">${item.subtotal.toFixed(2)}</TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemoveItem(item.id)}
                                className="h-8 w-8"
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="h-24 text-center">
                            No hay items en la factura
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex justify-end">
                  <div className="w-1/2 space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Impuestos (16%):</span>
                      <span>${impuestos.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Total:</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 text-sm text-muted-foreground">* Campos obligatorios</div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                "Guardando..."
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Generar Factura
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
