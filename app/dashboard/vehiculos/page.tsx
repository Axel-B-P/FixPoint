"use client"

import { useState } from "react"
import { ChevronDown, Download, Filter, Plus, Search, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { VehiculoFormModal } from "@/components/vehiculos/vehiculo-form-modal"
import { VehiculoDetailModal } from "@/components/vehiculos/vehiculo-detail-modal"
import { VehiculoHistorialModal } from "@/components/vehiculos/vehiculo-historial-modal"
import { IntervencionFormModal } from "@/components/intervenciones/intervencion-form-modal"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useToast } from "@/components/ui/use-toast"

// Datos iniciales de ejemplo para vehículos
const vehiculosDataInitial = [
  {
    id: 1,
    placa: "ABC123",
    marca: "Toyota",
    modelo: "Corolla",
    año: 2019,
    color: "Blanco",
    propietario: "Juan Pérez",
    estado: "Activo",
    ultimaVisita: "15/04/2024",
  },
  {
    id: 2,
    placa: "XYZ789",
    marca: "Honda",
    modelo: "Civic",
    año: 2020,
    color: "Azul",
    propietario: "María González",
    estado: "En servicio",
    ultimaVisita: "20/04/2024",
  },
  {
    id: 3,
    placa: "DEF456",
    marca: "Nissan",
    modelo: "Sentra",
    año: 2018,
    color: "Gris",
    propietario: "Carlos Rodríguez",
    estado: "Activo",
    ultimaVisita: "10/03/2024",
  },
  {
    id: 4,
    placa: "GHI789",
    marca: "Chevrolet",
    modelo: "Spark",
    año: 2021,
    color: "Rojo",
    propietario: "Ana Martínez",
    estado: "Inactivo",
    ultimaVisita: "05/01/2024",
  },
  {
    id: 5,
    placa: "JKL012",
    marca: "Ford",
    modelo: "Focus",
    año: 2017,
    color: "Negro",
    propietario: "Pedro Sánchez",
    estado: "Activo",
    ultimaVisita: "22/04/2024",
  },
  {
    id: 6,
    placa: "MNO345",
    marca: "Volkswagen",
    modelo: "Golf",
    año: 2022,
    color: "Verde",
    propietario: "Laura Díaz",
    estado: "En servicio",
    ultimaVisita: "18/04/2024",
  },
  {
    id: 7,
    placa: "PQR678",
    marca: "Kia",
    modelo: "Rio",
    año: 2020,
    color: "Plateado",
    propietario: "Roberto Gómez",
    estado: "Activo",
    ultimaVisita: "12/04/2024",
  },
  {
    id: 8,
    placa: "STU901",
    marca: "Hyundai",
    modelo: "Accent",
    año: 2019,
    color: "Dorado",
    propietario: "Sofía López",
    estado: "Inactivo",
    ultimaVisita: "30/12/2023",
  },
]

export default function VehiculosPage() {
  // Convertir vehiculosData a un estado para poder actualizarlo
  const [vehiculosData, setVehiculosData] = useState(vehiculosDataInitial)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredVehiculos, setFilteredVehiculos] = useState(vehiculosData)
  const [selectedEstado, setSelectedEstado] = useState("todos")
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)
  const [visibleColumns, setVisibleColumns] = useState({
    placa: true,
    marca: true,
    modelo: true,
    año: true,
    propietario: true,
    estado: true,
    ultimaVisita: true,
  })

  // Estados para los modales de acciones
  const [selectedVehiculo, setSelectedVehiculo] = useState<any>(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isIntervencionModalOpen, setIsIntervencionModalOpen] = useState(false)
  const [isHistorialModalOpen, setIsHistorialModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const { toast } = useToast()

  // Filtrar vehículos basado en término de búsqueda y estado
  const handleSearch = (term: string) => {
    setSearchTerm(term)
    filterVehiculos(term, selectedEstado)
  }

  const handleEstadoChange = (estado: string) => {
    setSelectedEstado(estado)
    filterVehiculos(searchTerm, estado)
  }

  const filterVehiculos = (term: string, estado: string) => {
    let filtered = vehiculosData

    // Filtrar por término de búsqueda
    if (term) {
      filtered = filtered.filter(
        (vehiculo) =>
          vehiculo.placa.toLowerCase().includes(term.toLowerCase()) ||
          vehiculo.marca.toLowerCase().includes(term.toLowerCase()) ||
          vehiculo.modelo.toLowerCase().includes(term.toLowerCase()) ||
          vehiculo.propietario.toLowerCase().includes(term.toLowerCase()),
      )
    }

    // Filtrar por estado
    if (estado !== "todos") {
      filtered = filtered.filter((vehiculo) => vehiculo.estado.toLowerCase() === estado.toLowerCase())
    }

    setFilteredVehiculos(filtered)
    setCurrentPage(1)
  }

  // Función para manejar la creación exitosa de un vehículo
  const handleVehiculoCreated = (nuevoVehiculo: any) => {
    // Generar un ID único para el nuevo vehículo
    const newId = Math.max(...vehiculosData.map((v) => v.id)) + 1

    // Crear el nuevo vehículo con los datos del formulario
    const vehiculoCompleto = {
      id: newId,
      placa: nuevoVehiculo.placa,
      marca: nuevoVehiculo.marca.charAt(0).toUpperCase() + nuevoVehiculo.marca.slice(1),
      modelo: nuevoVehiculo.modelo,
      año: Number.parseInt(nuevoVehiculo.año),
      color: nuevoVehiculo.color || "",
      propietario: nuevoVehiculo.propietario,
      estado: "Activo", // Por defecto, el nuevo vehículo está activo
      ultimaVisita: new Date().toLocaleDateString("es-ES"), // Fecha actual como última visita
    }

    // Actualizar el array de vehículos
    const nuevosVehiculos = [...vehiculosData, vehiculoCompleto]
    setVehiculosData(nuevosVehiculos)

    // Actualizar también los vehículos filtrados si no hay filtros activos
    if (searchTerm === "" && selectedEstado === "todos") {
      setFilteredVehiculos(nuevosVehiculos)
    } else {
      // Si hay filtros activos, volver a aplicarlos
      filterVehiculos(searchTerm, selectedEstado)
    }
  }

  // Función para manejar la edición de un vehículo
  const handleVehiculoEdited = (vehiculoEditado: any) => {
    // Actualizar el vehículo en el array
    const nuevosVehiculos = vehiculosData.map((v) => (v.id === selectedVehiculo.id ? { ...v, ...vehiculoEditado } : v))

    setVehiculosData(nuevosVehiculos)

    // Actualizar también los vehículos filtrados
    filterVehiculos(searchTerm, selectedEstado)

    toast({
      title: "Vehículo actualizado",
      description: `El vehículo ${vehiculoEditado.marca} ${vehiculoEditado.modelo} ha sido actualizado correctamente.`,
    })
  }

  // Función para manejar la eliminación de un vehículo
  const handleDeleteVehiculo = () => {
    if (!selectedVehiculo) return

    // Eliminar el vehículo del array
    const nuevosVehiculos = vehiculosData.filter((v) => v.id !== selectedVehiculo.id)
    setVehiculosData(nuevosVehiculos)

    // Actualizar también los vehículos filtrados
    filterVehiculos(searchTerm, selectedEstado)

    toast({
      title: "Vehículo eliminado",
      description: `El vehículo ${selectedVehiculo.marca} ${selectedVehiculo.modelo} ha sido eliminado correctamente.`,
    })

    setIsDeleteDialogOpen(false)
  }

  // Función para manejar la creación de una intervención para un vehículo
  const handleIntervencionCreated = (nuevaIntervencion: any) => {
    toast({
      title: "Intervención registrada",
      description: `Se ha registrado una nueva intervención para el vehículo ${selectedVehiculo.marca} ${selectedVehiculo.modelo}.`,
    })

    setIsIntervencionModalOpen(false)
  }

  const handleDownload = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "Placa,Marca,Modelo,Año,Propietario,Estado,Última Visita\n" +
      filteredVehiculos
        .map((v) => `${v.placa},${v.marca},${v.modelo},${v.año},${v.propietario},${v.estado},${v.ultimaVisita}`)
        .join("\n")

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "vehiculos.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Calcular elementos a mostrar basado en paginación
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedVehiculos = filteredVehiculos.slice(startIndex, endIndex)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vehículos</h1>
          <p className="text-muted-foreground">Gestione los vehículos registrados en el sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsFormModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Vehículo
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex w-full md:w-auto items-center gap-2">
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar vehículos..."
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
                checked={selectedEstado === "activo"}
                onCheckedChange={() => handleEstadoChange("activo")}
              >
                Activo
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "en servicio"}
                onCheckedChange={() => handleEstadoChange("en servicio")}
              >
                En servicio
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "inactivo"}
                onCheckedChange={() => handleEstadoChange("inactivo")}
              >
                Inactivo
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex w-full md:w-auto items-center gap-2">
          <Select
            value={itemsPerPage.toString()}
            onValueChange={(value) => {
              setItemsPerPage(Number.parseInt(value))
              setCurrentPage(1) // Reset a primera página
            }}
          >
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
          <Button variant="outline" size="icon" onClick={handleDownload}>
            <Download className="h-4 w-4" />
            <span className="sr-only">Descargar</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Mostrar columnas</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Object.entries(visibleColumns).map(([key, visible]) => (
                <DropdownMenuCheckboxItem
                  key={key}
                  checked={visible}
                  onCheckedChange={(checked) => setVisibleColumns((prev) => ({ ...prev, [key]: checked }))}
                >
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {visibleColumns.placa && <TableHead>Placa</TableHead>}
              {visibleColumns.marca && <TableHead>Marca</TableHead>}
              {visibleColumns.modelo && <TableHead>Modelo</TableHead>}
              {visibleColumns.año && <TableHead>Año</TableHead>}
              {visibleColumns.propietario && <TableHead>Propietario</TableHead>}
              {visibleColumns.estado && <TableHead>Estado</TableHead>}
              {visibleColumns.ultimaVisita && <TableHead>Última Visita</TableHead>}
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedVehiculos.length > 0 ? (
              paginatedVehiculos.map((vehiculo) => (
                <TableRow key={vehiculo.id}>
                  {visibleColumns.placa && <TableCell className="font-medium">{vehiculo.placa}</TableCell>}
                  {visibleColumns.marca && <TableCell>{vehiculo.marca}</TableCell>}
                  {visibleColumns.modelo && <TableCell>{vehiculo.modelo}</TableCell>}
                  {visibleColumns.año && <TableCell>{vehiculo.año}</TableCell>}
                  {visibleColumns.propietario && <TableCell>{vehiculo.propietario}</TableCell>}
                  {visibleColumns.estado && (
                    <TableCell>
                      <Badge
                        variant={
                          vehiculo.estado === "Activo"
                            ? "default"
                            : vehiculo.estado === "En servicio"
                              ? "secondary"
                              : "outline"
                        }
                      >
                        {vehiculo.estado}
                      </Badge>
                    </TableCell>
                  )}
                  {visibleColumns.ultimaVisita && <TableCell>{vehiculo.ultimaVisita}</TableCell>}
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
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedVehiculo(vehiculo)
                            setIsDetailModalOpen(true)
                          }}
                        >
                          Ver detalles
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedVehiculo(vehiculo)
                            setIsEditModalOpen(true)
                          }}
                        >
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedVehiculo(vehiculo)
                            setIsIntervencionModalOpen(true)
                          }}
                        >
                          Registrar intervención
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedVehiculo(vehiculo)
                            setIsHistorialModalOpen(true)
                          }}
                        >
                          Ver historial
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => {
                            setSelectedVehiculo(vehiculo)
                            setIsDeleteDialogOpen(true)
                          }}
                        >
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No se encontraron vehículos
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Anterior
        </Button>
        <Button variant="outline" size="sm" className="px-4">
          {currentPage} de {Math.ceil(filteredVehiculos.length / itemsPerPage)}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage === Math.ceil(filteredVehiculos.length / itemsPerPage)}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Siguiente
        </Button>
      </div>

      {/* Modal de formulario de vehículo */}
      <VehiculoFormModal open={isFormModalOpen} onOpenChange={setIsFormModalOpen} onSuccess={handleVehiculoCreated} />

      {/* Modal de detalles de vehículo */}
      <VehiculoDetailModal open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen} vehiculo={selectedVehiculo} />

      {/* Modal de edición de vehículo */}
      <VehiculoFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        onSuccess={handleVehiculoEdited}
        vehiculo={selectedVehiculo}
        isEditing={true}
      />

      {/* Modal de registro de intervención */}
      <IntervencionFormModal
        open={isIntervencionModalOpen}
        onOpenChange={setIsIntervencionModalOpen}
        onSuccess={handleIntervencionCreated}
        vehiculoPreseleccionado={
          selectedVehiculo ? `${selectedVehiculo.marca} ${selectedVehiculo.modelo} - ${selectedVehiculo.placa}` : ""
        }
      />

      {/* Modal de historial de vehículo */}
      <VehiculoHistorialModal
        open={isHistorialModalOpen}
        onOpenChange={setIsHistorialModalOpen}
        vehiculo={selectedVehiculo}
      />

      {/* Diálogo de confirmación de eliminación */}
      <ConfirmDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        title="¿Eliminar vehículo?"
        description={`¿Está seguro que desea eliminar el vehículo ${selectedVehiculo?.marca} ${selectedVehiculo?.modelo} (${selectedVehiculo?.placa})? Esta acción no se puede deshacer.`}
        onConfirm={handleDeleteVehiculo}
      />
    </div>
  )
}
