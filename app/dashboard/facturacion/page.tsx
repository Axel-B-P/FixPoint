"use client"

import { useState } from "react"
import { ChevronDown, Download, FileText, Filter, Plus, Printer, Search, Send, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { FacturaFormModal } from "@/components/facturacion/factura-form-modal"
import { useToast } from "@/components/ui/use-toast"

// Datos iniciales para facturas
const initialFacturasData = [
  {
    id: 1,
    numero: "F-2024-001",
    cliente: "Juan Pérez",
    vehiculo: "Toyota Corolla - ABC123",
    fecha: "15/04/2024",
    total: "$180.00",
    estado: "Pagada",
    metodo: "Tarjeta",
  },
  {
    id: 2,
    numero: "F-2024-002",
    cliente: "María González",
    vehiculo: "Honda Civic - XYZ789",
    fecha: "20/04/2024",
    total: "$95.00",
    estado: "Pendiente",
    metodo: "Efectivo",
  },
  {
    id: 3,
    numero: "F-2024-003",
    cliente: "Carlos Rodríguez",
    vehiculo: "Nissan Sentra - DEF456",
    fecha: "10/03/2024",
    total: "$250.00",
    estado: "Pagada",
    metodo: "Transferencia",
  },
  {
    id: 4,
    numero: "F-2024-004",
    cliente: "Ana Martínez",
    vehiculo: "Chevrolet Spark - GHI789",
    fecha: "05/01/2024",
    total: "$60.00",
    estado: "Cancelada",
    metodo: "-",
  },
  {
    id: 5,
    numero: "F-2024-005",
    cliente: "Pedro Sánchez",
    vehiculo: "Ford Focus - JKL012",
    fecha: "22/04/2024",
    total: "$145.00",
    estado: "Pagada",
    metodo: "Tarjeta",
  },
  {
    id: 6,
    numero: "F-2024-006",
    cliente: "Laura Díaz",
    vehiculo: "Volkswagen Golf - MNO345",
    fecha: "18/04/2024",
    total: "$380.00",
    estado: "Pendiente",
    metodo: "Efectivo",
  },
]

export default function FacturacionPage() {
  const [facturasData, setFacturasData] = useState(initialFacturasData)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredFacturas, setFilteredFacturas] = useState(initialFacturasData)
  const [selectedEstado, setSelectedEstado] = useState("todos")
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const { toast } = useToast()

  // Filtrar facturas basado en término de búsqueda y estado
  const handleSearch = (term: string) => {
    setSearchTerm(term)
    filterFacturas(term, selectedEstado)
  }

  const handleEstadoChange = (estado: string) => {
    setSelectedEstado(estado)
    filterFacturas(searchTerm, estado)
  }

  const filterFacturas = (term: string, estado: string) => {
    let filtered = facturasData

    // Filtrar por término de búsqueda
    if (term) {
      filtered = filtered.filter(
        (factura) =>
          factura.numero.toLowerCase().includes(term.toLowerCase()) ||
          factura.cliente.toLowerCase().includes(term.toLowerCase()) ||
          factura.vehiculo.toLowerCase().includes(term.toLowerCase()),
      )
    }

    // Filtrar por estado
    if (estado !== "todos") {
      filtered = filtered.filter((factura) => factura.estado.toLowerCase() === estado.toLowerCase())
    }

    setFilteredFacturas(filtered)
  }

  // Función para manejar la creación exitosa de una factura
  const handleFacturaCreated = (nuevaFactura: any) => {
    const facturaConId = {
      ...nuevaFactura,
      id: Math.max(...facturasData.map((f) => f.id)) + 1,
      numero: `F-2024-${String(Math.max(...facturasData.map((f) => f.id)) + 1).padStart(3, "0")}`,
      total: `$${nuevaFactura.total || "0.00"}`,
    }

    setFacturasData((prev) => [...prev, facturaConId])
    filterFacturas(searchTerm, selectedEstado)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Facturación</h1>
          <p className="text-muted-foreground">Gestione las facturas de los servicios prestados</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsFormModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Factura
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex w-full md:w-auto items-center gap-2">
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar facturas..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
                <span className="sr-only">Filtrar</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <DropdownMenuLabel>Filtrar por</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="font-normal">Estado</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "todos"}
                onCheckedChange={() => handleEstadoChange("todos")}
              >
                Todos
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "pagada"}
                onCheckedChange={() => handleEstadoChange("pagada")}
              >
                Pagada
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "pendiente"}
                onCheckedChange={() => handleEstadoChange("pendiente")}
              >
                Pendiente
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "cancelada"}
                onCheckedChange={() => handleEstadoChange("cancelada")}
              >
                Cancelada
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex w-full md:w-auto items-center gap-2">
          <Select defaultValue="10">
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Mostrar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon">
            <Download className="h-4 w-4" />
            <span className="sr-only">Descargar</span>
          </Button>
          <Button variant="outline" size="icon">
            <SlidersHorizontal className="h-4 w-4" />
            <span className="sr-only">Configurar columnas</span>
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Vehículo</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Método de Pago</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredFacturas.length > 0 ? (
              filteredFacturas.map((factura) => (
                <TableRow key={factura.id}>
                  <TableCell className="font-medium">{factura.numero}</TableCell>
                  <TableCell>{factura.cliente}</TableCell>
                  <TableCell>{factura.vehiculo}</TableCell>
                  <TableCell>{factura.fecha}</TableCell>
                  <TableCell>{factura.total}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        factura.estado === "Pagada"
                          ? "default"
                          : factura.estado === "Pendiente"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {factura.estado}
                    </Badge>
                  </TableCell>
                  <TableCell>{factura.metodo}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <ChevronDown className="h-4 w-4" />
                          <span className="sr-only">Abrir menú</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem>
                          <FileText className="mr-2 h-4 w-4" />
                          Ver factura
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem>
                          <Printer className="mr-2 h-4 w-4" />
                          Imprimir
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem>
                          <Send className="mr-2 h-4 w-4" />
                          Enviar por email
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem>Registrar pago</DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem className="text-red-600">Anular factura</DropdownMenuCheckboxItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No se encontraron facturas
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button variant="outline" size="sm" disabled>
          Anterior
        </Button>
        <Button variant="outline" size="sm" className="px-4">
          1
        </Button>
        <Button variant="outline" size="sm" disabled>
          Siguiente
        </Button>
      </div>

      {/* Modal de formulario de factura */}
      <FacturaFormModal open={isFormModalOpen} onOpenChange={setIsFormModalOpen} onSuccess={handleFacturaCreated} />
    </div>
  )
}
