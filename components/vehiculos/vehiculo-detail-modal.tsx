"use client"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

interface VehiculoDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vehiculo: any
}

export function VehiculoDetailModal({ open, onOpenChange, vehiculo }: VehiculoDetailModalProps) {
  if (!vehiculo) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Detalles del Vehículo</DialogTitle>
          <DialogDescription>
            Información completa del vehículo {vehiculo.marca} {vehiculo.modelo}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Placa</h3>
              <p className="font-semibold">{vehiculo.placa}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Marca</h3>
              <p>{vehiculo.marca}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Modelo</h3>
              <p>{vehiculo.modelo}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Año</h3>
              <p>{vehiculo.año}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Color</h3>
              <p>{vehiculo.color || "No especificado"}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Propietario</h3>
              <p>{vehiculo.propietario}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Estado</h3>
              <Badge
                variant={
                  vehiculo.estado === "Activo" ? "default" : vehiculo.estado === "En servicio" ? "secondary" : "outline"
                }
              >
                {vehiculo.estado}
              </Badge>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Última Visita</h3>
              <p>{vehiculo.ultimaVisita}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
