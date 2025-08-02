"use client"

import { useState } from "react"
import { ChevronDown, Download, Filter, Plus, Search, SlidersHorizontal } from "lucide-react"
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
import { IntervencionFormModal } from "@/components/intervenciones/intervencion-form-modal"
import { useToast } from "@/components/ui/use-toast"

// Datos iniciales para intervenciones
const initialIntervencionesData = [
  {
    id: 1,
    tipo: "Reparación",
    descripcion: "Cambio de frenos",
    vehiculo: "Toyota Corolla - ABC123",
    cliente: "Juan Pérez",
    mecanico: "Miguel Ángel",
    fechaInicio: "15/04/2024",
    estado: "Completado",
    costo: "$150.00",
  },
  {
    id: 2,
    tipo: "Mantenimiento",
    descripcion: "Cambio de aceite y filtros",
    vehiculo: "Honda Civic - XYZ789",
    cliente: "María González",
    mecanico: "Roberto Sánchez",
    fechaInicio: "20/04/2024",
    estado: "En progreso",
    costo: "$80.00",
  },
  {
    id: 3,
    tipo: "Reparación",
    descripcion: "Reparación de alternador",
    vehiculo: "Nissan Sentra - DEF456",
    cliente: "Carlos Rodríguez",
    mecanico: "Miguel Ángel",
    fechaInicio: "10/03/2024",
    estado: "Completado",
    costo: "$220.00",
  },
  {
    id: 4,
    tipo: "Diagnóstico",
    descripcion: "Diagnóstico electrónico",
    vehiculo: "Chevrolet Spark - GHI789",
    cliente: "Ana Martínez",
    mecanico: "Luis Morales",
    fechaInicio: "22/04/2024",
    estado: "Pendiente",
    costo: "$50.00",
  },
  {
    id: 5,
    tipo: "Mantenimiento",
    descripcion: "Alineación y balanceo",
    vehiculo: "Ford Focus - JKL012",
    cliente: "Pedro Sánchez",
    mecanico: "Roberto Sánchez",
    fechaInicio: "21/04/2024",
    estado: "En progreso",
    costo: "$120.00",
  },
  {
    id: 6,
    tipo: "Reparación",
    descripcion: "Cambio de correa de distribución",
    vehiculo: "Volkswagen Golf - MNO345",
    cliente: "Laura Díaz",
    mecanico: "Miguel Ángel",
    fechaInicio: "18/04/2024",
    estado: "Completado",
    costo: "$350.00",
  },
]

export default function IntervencionesPage() {
  const [intervencionesData, setIntervencionesData] = useState(initialIntervencionesData)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredIntervenciones, setFilteredIntervenciones] = useState(initialIntervencionesData)
  const [selectedTipo, setSelectedTipo] = useState("todos")
  const [selectedEstado, setSelectedEstado] = useState("todos")
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [pageSize, setPageSize] = useState(10)
  const [currentPage, setCurrentPage] = useState(0)
  const [visibleColumns, setVisibleColumns] = useState({
    tipo: true,
    descripcion: true,
    vehiculo: true,
    cliente: true,
    mecanico: true,
    fechaInicio: true,
    estado: true,
    costo: true,
  })

  const { toast } = useToast()

  // Filtrar intervenciones basado en término de búsqueda, tipo y estado
  const handleSearch = (term: string) => {
    setSearchTerm(term)
    filterIntervenciones(term, selectedTipo, selectedEstado)
  }

  const handleTipoChange = (tipo: string) => {
    setSelectedTipo(tipo)
    filterIntervenciones(searchTerm, tipo, selectedEstado)
  }

  const handleEstadoChange = (estado: string) => {
    setSelectedEstado(estado)
    filterIntervenciones(searchTerm, selectedTipo, estado)
  }

  const filterIntervenciones = (term: string, tipo: string, estado: string) => {
    let filtered = intervencionesData

    // Filtrar por término de búsqueda
    if (term) {
      filtered = filtered.filter(
        (intervencion) =>
          intervencion.descripcion.toLowerCase().includes(term.toLowerCase()) ||
          intervencion.vehiculo.toLowerCase().includes(term.toLowerCase()) ||
          intervencion.cliente.toLowerCase().includes(term.toLowerCase()) ||
          intervencion.mecanico.toLowerCase().includes(term.toLowerCase()),
      )
    }

    // Filtrar por tipo
    if (tipo !== "todos") {
      filtered = filtered.filter((intervencion) => intervencion.tipo.toLowerCase() === tipo.toLowerCase())
    }

    // Filtrar por estado
    if (estado !== "todos") {
      filtered = filtered.filter((intervencion) => intervencion.estado.toLowerCase() === estado.toLowerCase())
    }

    setFilteredIntervenciones(filtered)
    setCurrentPage(0) // Reset to first page when filtering
  }

  // Función para manejar la creación exitosa de una intervención
  const handleIntervencionCreated = (nuevaIntervencion: any) => {
    const intervencionConId = {
      ...nuevaIntervencion,
      id: Math.max(...intervencionesData.map((i) => i.id)) + 1,
      costo: nuevaIntervencion.costoEstimado ? `$${nuevaIntervencion.costoEstimado}` : "$0.00",
    }

    setIntervencionesData((prev) => [...prev, intervencionConId])
    filterIntervenciones(searchTerm, selectedTipo, selectedEstado)
  }

  // Función para descargar CSV
  const downloadCsv = () => {
    try {
      const headers = ["Tipo", "Descripción", "Vehículo", "Cliente", "Mecánico", "Fecha", "Estado", "Costo"]
      const csvContent = [
        headers.join(","),
        ...filteredIntervenciones.map((row) =>
          [
            `"${row.tipo}"`,
            `"${row.descripcion}"`,
            `"${row.vehiculo}"`,
            `"${row.cliente}"`,
            `"${row.mecanico}"`,
            `"${row.fechaInicio}"`,
            `"${row.estado}"`,
            `"${row.costo}"`,
          ].join(","),
        ),
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "intervenciones.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: "Descarga exitosa",
        description: "El archivo CSV se ha descargado correctamente.",
      })
    } catch (error) {
      toast({
        title: "Error al descargar",
        description: "No se pudo generar el archivo CSV.",
        variant: "destructive",
      })
    }
  }

  // Función para cambiar el tamaño de página
  const handlePageSizeChange = (newPageSize: string) => {
    setPageSize(Number(newPageSize))
    setCurrentPage(0)
  }

  // Función para alternar visibilidad de columnas
  const toggleColumnVisibility = (column: string) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [column]: !prev[column],
    }))
  }

  // Calcular datos paginados
  const startIndex = currentPage * pageSize
  const endIndex = startIndex + pageSize
  const paginatedData = filteredIntervenciones.slice(startIndex, endIndex)
  const totalPages = Math.ceil(filteredIntervenciones.length / pageSize)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Intervenciones</h1>
          <p className="text-muted-foreground">Gestione las reparaciones y mantenimientos de los vehículos</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsFormModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nueva Intervención
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex w-full md:w-auto items-center gap-2">
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar intervenciones..."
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
              <DropdownMenuLabel className="font-normal">Tipo</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={selectedTipo === "todos"}
                onCheckedChange={() => handleTipoChange("todos")}
              >
                Todos
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedTipo === "reparación"}
                onCheckedChange={() => handleTipoChange("reparación")}
              >
                Reparación
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedTipo === "mantenimiento"}
                onCheckedChange={() => handleTipoChange("mantenimiento")}
              >
                Mantenimiento
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedTipo === "diagnóstico"}
                onCheckedChange={() => handleTipoChange("diagnóstico")}
              >
                Diagnóstico
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="font-normal">Estado</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "todos"}
                onCheckedChange={() => handleEstadoChange("todos")}
              >
                Todos
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "pendiente"}
                onCheckedChange={() => handleEstadoChange("pendiente")}
              >
                Pendiente
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "en progreso"}
                onCheckedChange={() => handleEstadoChange("en progreso")}
              >
                En progreso
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "completado"}
                onCheckedChange={() => handleEstadoChange("completado")}
              >
                Completado
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex w-full md:w-auto items-center gap-2">
          <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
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
          <Button variant="outline" size="icon" onClick={downloadCsv}>
            <Download className="h-4 w-4" />
            <span className="sr-only">Descargar</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <SlidersHorizontal className="h-4 w-4" />
                <span className="sr-only">Configurar columnas</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Mostrar columnas</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={visibleColumns.tipo}
                onCheckedChange={() => toggleColumnVisibility("tipo")}
              >
                Tipo
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.descripcion}
                onCheckedChange={() => toggleColumnVisibility("descripcion")}
              >
                Descripción
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.vehiculo}
                onCheckedChange={() => toggleColumnVisibility("vehiculo")}
              >
                Vehículo
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.cliente}
                onCheckedChange={() => toggleColumnVisibility("cliente")}
              >
                Cliente
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.mecanico}
                onCheckedChange={() => toggleColumnVisibility("mecanico")}
              >
                Mecánico
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.fechaInicio}
                onCheckedChange={() => toggleColumnVisibility("fechaInicio")}
              >
                Fecha
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.estado}
                onCheckedChange={() => toggleColumnVisibility("estado")}
              >
                Estado
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visibleColumns.costo}
                onCheckedChange={() => toggleColumnVisibility("costo")}
              >
                Costo
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.tipo && <TableHead>Tipo</TableHead>}
              {visibleColumns.descripcion && <TableHead>Descripción</TableHead>}
              {visibleColumns.vehiculo && <TableHead>Vehículo</TableHead>}
              {visibleColumns.cliente && <TableHead>Cliente</TableHead>}
              {visibleColumns.mecanico && <TableHead>Mecánico</TableHead>}
              {visibleColumns.fechaInicio && <TableHead>Fecha</TableHead>}
              {visibleColumns.estado && <TableHead>Estado</TableHead>}
              {visibleColumns.costo && <TableHead>Costo</TableHead>}
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length > 0 ? (
              paginatedData.map((intervencion) => (
                <TableRow key={intervencion.id}>
                  {visibleColumns.tipo && (
                    <TableCell>
                      <Badge
                        variant={
                          intervencion.tipo === "Reparación"
                            ? "destructive"
                            : intervencion.tipo === "Mantenimiento"
                              ? "default"
                              : "secondary"
                        }
                      >
                        {intervencion.tipo}
                      </Badge>
                    </TableCell>
                  )}
                  {visibleColumns.descripcion && (
                    <TableCell className="font-medium">{intervencion.descripcion}</TableCell>
                  )}
                  {visibleColumns.vehiculo && <TableCell>{intervencion.vehiculo}</TableCell>}
                  {visibleColumns.cliente && <TableCell>{intervencion.cliente}</TableCell>}
                  {visibleColumns.mecanico && <TableCell>{intervencion.mecanico}</TableCell>}
                  {visibleColumns.fechaInicio && <TableCell>{intervencion.fechaInicio}</TableCell>}
                  {visibleColumns.estado && (
                    <TableCell>
                      <Badge
                        variant={
                          intervencion.estado === "Completado"
                            ? "outline"
                            : intervencion.estado === "En progreso"
                              ? "secondary"
                              : "default"
                        }
                      >
                        {intervencion.estado}
                      </Badge>
                    </TableCell>
                  )}
                  {visibleColumns.costo && <TableCell>{intervencion.costo}</TableCell>}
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
                        <DropdownMenuCheckboxItem>Ver detalles</DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem>Editar</DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem>Actualizar estado</DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem>Generar factura</DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem className="text-red-600">Eliminar</DropdownMenuCheckboxItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  No se encontraron intervenciones
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between space-x-2 py-4">
        <div className="text-sm text-muted-foreground">
          Mostrando {startIndex + 1} a {Math.min(endIndex, filteredIntervenciones.length)} de{" "}
          {filteredIntervenciones.length} intervenciones
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
            disabled={currentPage === 0}
          >
            Anterior
          </Button>
          <div className="flex items-center space-x-1">
            <span className="text-sm">
              Página {currentPage + 1} de {totalPages}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
            disabled={currentPage >= totalPages - 1}
          >
            Siguiente
          </Button>
        </div>
      </div>

      {/* Modal de formulario de intervención */}
      <IntervencionFormModal
        open={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        onSuccess={handleIntervencionCreated}
      />
    </div>
  )
}
