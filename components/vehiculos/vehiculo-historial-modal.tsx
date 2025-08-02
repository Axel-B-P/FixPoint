"use client"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface VehiculoHistorialModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vehiculo: any
}

export function VehiculoHistorialModal({ open, onOpenChange, vehiculo }: VehiculoHistorialModalProps) {
  if (!vehiculo) return null

  // Datos de ejemplo para el historial
  const historialData = [
    {
      id: 1,
      fecha: "15/04/2024",
      tipo: "Mantenimiento",
      descripcion: "Cambio de aceite y filtros",
      mecanico: "Roberto Sánchez",
      costo: "$80.00",
    },
    {
      id: 2,
      fecha: "10/01/2024",
      tipo: "Reparación",
      descripcion: "Cambio de frenos delanteros",
      mecanico: "Miguel Ángel",
      costo: "$150.00",
    },
    {
      id: 3,
      fecha: "05/10/2023",
      tipo: "Diagnóstico",
      descripcion: "Revisión de sistema eléctrico",
      mecanico: "Luis Morales",
      costo: "$50.00",
    },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>Historial del Vehículo</DialogTitle>
          <DialogDescription>
            Historial de intervenciones para {vehiculo.marca} {vehiculo.modelo} ({vehiculo.placa})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Mecánico</TableHead>
                  <TableHead>Costo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {historialData.length > 0 ? (
                  historialData.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.fecha}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            item.tipo === "Reparación"
                              ? "destructive"
                              : item.tipo === "Mantenimiento"
                                ? "default"
                                : "secondary"
                          }
                        >
                          {item.tipo}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{item.descripcion}</TableCell>
                      <TableCell>{item.mecanico}</TableCell>
                      <TableCell>{item.costo}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      No hay registros de intervenciones para este vehículo
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
