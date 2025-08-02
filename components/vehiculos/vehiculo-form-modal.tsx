"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Save, X } from "lucide-react"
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
import { createVehiculo, updateVehiculo, getClientes } from "@/lib/database"

interface VehiculoFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (vehiculo: any) => void
  vehiculo?: any
  isEditing?: boolean
}

export function VehiculoFormModal({
  open,
  onOpenChange,
  onSuccess,
  vehiculo,
  isEditing = false,
}: VehiculoFormModalProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [clientes, setClientes] = useState<any[]>([])

  // Estado para el formulario
  const [formData, setFormData] = useState({
    placa: "",
    marca: "",
    modelo: "",
    año: "",
    color: "",
    kilometraje: "",
    cliente_id: "",
  })

  // Cargar clientes al abrir el modal
  useEffect(() => {
    if (open) {
      loadClientes()
    }
  }, [open])

  // Cargar datos del vehículo si estamos en modo edición
  useEffect(() => {
    if (isEditing && vehiculo) {
      setFormData({
        placa: vehiculo.placa || "",
        marca: vehiculo.marca?.toLowerCase() || "",
        modelo: vehiculo.modelo || "",
        año: vehiculo.año?.toString() || "",
        color: vehiculo.color || "",
        kilometraje: vehiculo.kilometraje?.toString() || "",
        cliente_id: vehiculo.cliente_id?.toString() || "",
      })
    }
  }, [isEditing, vehiculo, open])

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

  // Manejar cambios en los inputs
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Manejar cambios en los selects
  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Manejar envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const vehiculoData = {
        placa: formData.placa,
        marca: formData.marca,
        modelo: formData.modelo,
        año: Number.parseInt(formData.año),
        color: formData.color,
        kilometraje: Number.parseInt(formData.kilometraje) || 0,
        cliente_id: Number.parseInt(formData.cliente_id),
      }

      let result
      if (isEditing && vehiculo?.id) {
        result = await updateVehiculo(vehiculo.id, vehiculoData)
      } else {
        result = await createVehiculo(vehiculoData)
      }

      // Mostrar notificación de éxito
      toast({
        title: isEditing ? "Vehículo actualizado" : "Vehículo registrado",
        description: `El vehículo ${formData.marca} ${formData.modelo} con placa ${formData.placa} ha sido ${isEditing ? "actualizado" : "registrado"} exitosamente.`,
      })

      // Llamar al callback de éxito si existe
      if (onSuccess) {
        onSuccess(result)
      }

      // Cerrar el modal y resetear el formulario si no estamos editando
      onOpenChange(false)
      if (!isEditing) {
        setFormData({
          placa: "",
          marca: "",
          modelo: "",
          año: "",
          color: "",
          kilometraje: "",
          cliente_id: "",
        })
      }

      // Refrescar la página
      router.refresh()
    } catch (error) {
      console.error("Error al guardar vehículo:", error)
      toast({
        title: "Error",
        description: `Hubo un problema al ${isEditing ? "actualizar" : "registrar"} el vehículo. Inténtalo de nuevo.`,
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
          <DialogTitle>{isEditing ? "Editar Vehículo" : "Registrar Nuevo Vehículo"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Modifique los datos del vehículo según sea necesario."
              : "Complete el formulario con los datos del vehículo."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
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
                <Label htmlFor="placa">Número de Placa *</Label>
                <Input
                  id="placa"
                  name="placa"
                  placeholder="ABC123"
                  value={formData.placa}
                  onChange={handleInputChange}
                  required
                  disabled={isEditing}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kilometraje">Kilometraje</Label>
                <Input
                  id="kilometraje"
                  name="kilometraje"
                  type="number"
                  placeholder="50000"
                  value={formData.kilometraje}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="marca">Marca *</Label>
                <Select value={formData.marca} onValueChange={(value) => handleSelectChange("marca", value)}>
                  <SelectTrigger id="marca">
                    <SelectValue placeholder="Seleccionar marca" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="toyota">Toyota</SelectItem>
                    <SelectItem value="honda">Honda</SelectItem>
                    <SelectItem value="nissan">Nissan</SelectItem>
                    <SelectItem value="chevrolet">Chevrolet</SelectItem>
                    <SelectItem value="ford">Ford</SelectItem>
                    <SelectItem value="volkswagen">Volkswagen</SelectItem>
                    <SelectItem value="kia">Kia</SelectItem>
                    <SelectItem value="hyundai">Hyundai</SelectItem>
                    <SelectItem value="mazda">Mazda</SelectItem>
                    <SelectItem value="bmw">BMW</SelectItem>
                    <SelectItem value="mercedes">Mercedes-Benz</SelectItem>
                    <SelectItem value="audi">Audi</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="modelo">Modelo *</Label>
                <Input
                  id="modelo"
                  name="modelo"
                  placeholder="Corolla"
                  value={formData.modelo}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="año">Año *</Label>
                <Input
                  id="año"
                  name="año"
                  type="number"
                  placeholder="2023"
                  min="1900"
                  max="2030"
                  value={formData.año}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Input
                  id="color"
                  name="color"
                  placeholder="Blanco"
                  value={formData.color}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="pt-4 text-sm text-muted-foreground">* Campos obligatorios</div>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              <X className="mr-2 h-4 w-4" />
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                "Guardando..."
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  {isEditing ? "Actualizar Vehículo" : "Guardar Vehículo"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
