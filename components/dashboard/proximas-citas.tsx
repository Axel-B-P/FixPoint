"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User, Car, Phone, Plus } from "lucide-react"
import { getProximasCitas, type Cita } from "@/lib/database"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

interface ProximasCitasProps {
  limite?: number
}

export function ProximasCitas({ limite = 5 }: ProximasCitasProps) {
  const { toast } = useToast()
  const [citas, setCitas] = useState<Cita[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCitas = async () => {
    try {
      const data = await getProximasCitas(limite)
      setCitas(data || [])
    } catch (error) {
      console.error("Error fetching citas:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las próximas citas.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCitas()
  }, [limite])

  const formatearFecha = (fecha: string) => {
    const hoy = new Date()
    const fechaCita = new Date(fecha)
    const mañana = new Date(hoy)
    mañana.setDate(hoy.getDate() + 1)
    const pasadoMañana = new Date(hoy)
    pasadoMañana.setDate(hoy.getDate() + 2)

    if (fechaCita.toDateString() === hoy.toDateString()) {
      return "Hoy"
    } else if (fechaCita.toDateString() === mañana.toDateString()) {
      return "Mañana"
    } else if (fechaCita.toDateString() === pasadoMañana.toDateString()) {
      return "Pasado mañana"
    } else {
      const diasSemana = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
      return diasSemana[fechaCita.getDay()]
    }
  }

  const formatearHora = (hora: string) => {
    const [horas, minutos] = hora.split(":")
    const horaNum = Number.parseInt(horas)
    const ampm = horaNum >= 12 ? "PM" : "AM"
    const hora12 = horaNum % 12 || 12
    return `${hora12}:${minutos} ${ampm}`
  }

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "Programada":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "Confirmada":
        return "bg-green-100 text-green-800 border-green-200"
      case "En Proceso":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case "Programada":
        return "🔵"
      case "Confirmada":
        return "🟢"
      case "En Proceso":
        return "🟡"
      default:
        return "⚪"
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Próximas Citas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-muted" />
                    <div className="space-y-1">
                      <div className="h-4 bg-muted rounded w-32" />
                      <div className="h-3 bg-muted rounded w-48" />
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="h-4 bg-muted rounded w-16" />
                    <div className="h-3 bg-muted rounded w-12" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Próximas Citas
          </CardTitle>
          <CardDescription>Agenda para los próximos días</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/agenda">
              <Calendar className="h-4 w-4 mr-2" />
              Ver agenda
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/dashboard/agenda/nueva">
              <Plus className="h-4 w-4 mr-2" />
              Nueva cita
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {citas.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No hay citas programadas</p>
            <Button className="mt-4" asChild>
              <Link href="/dashboard/agenda/nueva">
                <Plus className="h-4 w-4 mr-2" />
                Programar primera cita
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {citas.map((cita) => (
              <div
                key={cita.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getEstadoIcon(cita.estado)}</span>
                    <Badge className={getEstadoColor(cita.estado)} size="sm">
                      {cita.estado}
                    </Badge>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <p className="font-medium text-sm">
                        {cita.cliente?.nombre} {cita.cliente?.apellido}
                      </p>
                      {cita.cliente?.telefono && (
                        <a href={`tel:${cita.cliente.telefono}`} className="text-muted-foreground hover:text-primary">
                          <Phone className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Car className="h-3 w-3 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">
                        {cita.descripcion} - {cita.vehiculo?.marca} {cita.vehiculo?.modelo} ({cita.vehiculo?.placa})
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatearFecha(cita.fecha)}</p>
                  <div className="flex items-center gap-1 justify-end">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">{formatearHora(cita.hora)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
