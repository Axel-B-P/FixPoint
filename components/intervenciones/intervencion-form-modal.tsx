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
import { createIntervencion, getVehiculos } from "@/lib/database"

interface IntervencionFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (intervencion: any) => void
  vehiculoPreseleccionado?: string
}

export function IntervencionFormModal({
  open,
  onOpenChange,
  onSuccess,
  vehiculoPreseleccionado = "",
}: IntervencionFormModalProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [vehiculos, setVehiculos] = useState<any[]>([])

  // Estado para el formulario
  const [formData, setFormData] = useState({
    descripcion: "",
    vehiculo_id: "",
    mecanico: "",
    fecha_inicio: "",
    estado: "Pendiente" as "Pendiente" | "En Proceso" | "Completado",
    costo: "",
  })

  // Cargar vehículos al abrir el modal
  useEffect(() => {
    if (open) {
      loadVehiculos()
    }
  }, [open])

  // Actualizar el vehículo si viene preseleccionado
  useEffect(() => {
    if (vehiculoPreseleccionado && open && vehiculos.length > 0) {
      const vehiculoEncontrado = vehiculos.find(
        (v) => `${v.marca} ${v.modelo} - ${v.placa}` === vehiculoPreseleccionado,
      )
      if (vehiculoEncontrado) {
        setFormData((prev) => ({
          ...prev,
          vehiculo_id: vehiculoEncontrado.id.toString(),
        }))
      }
    }
  }, [vehiculoPreseleccionado, open, vehiculos])

  const loadVehiculos = async () => {
    try {
      const vehiculosData = await getVehiculos()
      setVehiculos(vehiculosData)
    } catch (error) {
      console.error("Error loading vehiculos:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los vehículos.",
        variant: "destructive",
      })
    }
  }

  // Manejar cambios en los inputs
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

  // Manejar envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const intervencionData = {
        descripcion: formData.descripcion,
        vehiculo_id: Number.parseInt(formData.vehiculo_id),
        mecanico: formData.mecanico,
        fecha_inicio: formData.fecha_inicio,
        estado: formData.estado,
        costo: Number.parseFloat(formData.costo) || 0,
      }

      const result = await createIntervencion(intervencionData)

      // Mostrar notificación de éxito
      toast({
        title: "Intervención registrada",
        description: `La intervención ha sido registrada exitosamente.`,
      })

      // Cerrar el modal y resetear el formulario
      onOpenChange(false)
      setFormData({
        descripcion: "",
        vehiculo_id: "",
        mecanico: "",
        fecha_inicio: "",
        estado: "Pendiente",
        costo: "",
      })

      // Llamar al callback de éxito si existe
      if (onSuccess) {
        onSuccess(result)
      }

      // Refrescar la página
      router.refresh()
    } catch (error) {
      console.error("Error al crear intervención:", error)
      toast({
        title: "Error",
        description: "No se pudo registrar la intervención. Inténtelo de nuevo.",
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
          <DialogTitle>Registrar Nueva Intervención</DialogTitle>
          <DialogDescription>Complete el formulario con los datos de la intervención.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Información de la Intervención */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Información de la Intervención</h3>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción *</Label>
                <Input
                  id="descripcion"
                  name="descripcion"
                  placeholder="Cambio de frenos, aceite, etc."
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha_inicio">Fecha de Inicio *</Label>
                <Input
                  id="fecha_inicio"
                  name="fecha_inicio"
                  type="date"
                  value={formData.fecha_inicio}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="estado">Estado *</Label>
                <Select value={formData.estado} onValueChange={(value) => handleSelectChange("estado", value)} required>
                  <SelectTrigger id="estado">
                    <SelectValue placeholder="Seleccionar estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pendiente">Pendiente</SelectItem>
                    <SelectItem value="En Proceso">En Proceso</SelectItem>
                    <SelectItem value="Completado">Completado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="costo">Costo ($)</Label>
                <Input
                  id="costo"
                  name="costo"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.costo}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Información del Vehículo y Asignación */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Vehículo y Asignación</h3>

              <div className="space-y-2">
                <Label htmlFor="vehiculo_id">Vehículo *</Label>
                <Select
                  value={formData.vehiculo_id}
                  onValueChange={(value) => handleSelectChange("vehiculo_id", value)}
                  required
                >
                  <SelectTrigger id="vehiculo_id">
                    <SelectValue placeholder="Seleccionar vehículo" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehiculos.map((vehiculo) => (
                      <SelectItem key={vehiculo.id} value={vehiculo.id.toString()}>
                        {vehiculo.marca} {vehiculo.modelo} - {vehiculo.placa}
                        {vehiculo.cliente && ` (${vehiculo.cliente.nombre} ${vehiculo.cliente.apellido})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mecanico">Mecánico Asignado *</Label>
                <Select
                  value={formData.mecanico}
                  onValueChange={(value) => handleSelectChange("mecanico", value)}
                  required
                >
                  <SelectTrigger id="mecanico">
                    <SelectValue placeholder="Seleccionar mecánico" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Miguel Ángel">Miguel Ángel</SelectItem>
                    <SelectItem value="Roberto Sánchez">Roberto Sánchez</SelectItem>
                    <SelectItem value="Luis Morales">Luis Morales</SelectItem>
                    <SelectItem value="Javier Gómez">Javier Gómez</SelectItem>
                    <SelectItem value="Fernando López">Fernando López</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 text-sm text-muted-foreground">* Campos obligatorios</div>
            </div>
          </div>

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
                  Guardar Intervención
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
