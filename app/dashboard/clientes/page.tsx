"use client"

import { useState, useEffect } from "react"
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
import { ClienteFormModal } from "@/components/clientes/cliente-form-modal"
import { useToast } from "@/components/ui/use-toast"
import { useDebounce } from "@/hooks/use-debounce"

// Datos iniciales para clientes
const initialClientesData = [
  {
    id: 1,
    nombre: "Juan Pérez",
    telefono: "+1234567890",
    email: "juan.perez@ejemplo.com",
    direccion: "Calle Principal 123",
    vehiculos: 2,
    ultimaVisita: "15/04/2024",
    estado: "Activo",
  },
  {
    id: 2,
    nombre: "María González",
    telefono: "+0987654321",
    email: "maria.gonzalez@ejemplo.com",
    direccion: "Avenida Central 456",
    vehiculos: 1,
    ultimaVisita: "20/04/2024",
    estado: "Activo",
  },
  {
    id: 3,
    nombre: "Carlos Rodríguez",
    telefono: "+1122334455",
    email: "carlos.rodriguez@ejemplo.com",
    direccion: "Plaza Mayor 789",
    vehiculos: 3,
    ultimaVisita: "10/03/2024",
    estado: "Activo",
  },
  {
    id: 4,
    nombre: "Ana Martínez",
    telefono: "+5566778899",
    email: "ana.martinez@ejemplo.com",
    direccion: "Calle Secundaria 321",
    vehiculos: 1,
    ultimaVisita: "05/01/2024",
    estado: "Inactivo",
  },
  {
    id: 5,
    nombre: "Pedro Sánchez",
    telefono: "+9988776655",
    email: "pedro.sanchez@ejemplo.com",
    direccion: "Avenida Norte 654",
    vehiculos: 2,
    ultimaVisita: "22/04/2024",
    estado: "Activo",
  },
  {
    id: 6,
    nombre: "Laura Díaz",
    telefono: "+4433221100",
    email: "laura.diaz@ejemplo.com",
    direccion: "Calle Sur 987",
    vehiculos: 1,
    ultimaVisita: "18/04/2024",
    estado: "Activo",
  },
]

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

export default function ClientesPage() {
  const [clientesData, setClientesData] = useState(initialClientesData)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredClientes, setFilteredClientes] = useState(initialClientesData)
  const [selectedEstado, setSelectedEstado] = useState("todos")
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [columnVisibility, setColumnVisibility] = useState({
    nombre: true,
    telefono: true,
    email: true,
    direccion: true,
    vehiculos: true,
    ultimaVisita: true,
    estado: true,
  })
  const debouncedSearchTerm = useDebounce(searchTerm, 500)
  const [totalClientes, setTotalClientes] = useState(initialClientesData.length)
  const { toast } = useToast()

  useEffect(() => {
    filterClientes(debouncedSearchTerm, selectedEstado)
  }, [debouncedSearchTerm, selectedEstado, page, pageSize])

  // Filtrar clientes basado en término de búsqueda y estado
  const handleSearch = (term: string) => {
    setSearchTerm(term)
  }

  const handleEstadoChange = (estado: string) => {
    setSelectedEstado(estado)
    setPage(1) // Reset page when changing filter
  }

  const filterClientes = (term: string, estado: string) => {
    let filtered = clientesData

    // Filtrar por término de búsqueda
    if (term) {
      filtered = filtered.filter(
        (cliente) =>
          cliente.nombre.toLowerCase().includes(term.toLowerCase()) ||
          cliente.email.toLowerCase().includes(term.toLowerCase()) ||
          cliente.telefono.includes(term),
      )
    }

    // Filtrar por estado
    if (estado !== "todos") {
      filtered = filtered.filter((cliente) => cliente.estado.toLowerCase() === estado.toLowerCase())
    }

    setTotalClientes(filtered.length)

    // Apply pagination
    const startIndex = (page - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedClientes = filtered.slice(startIndex, endIndex)

    setFilteredClientes(paginatedClientes)
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handlePageSizeChange = (size: number) => {
    setPageSize(size)
    setPage(1) // Reset page when changing page size
  }

  const handleColumnVisibilityChange = (column: string, visible: boolean) => {
    setColumnVisibility({ ...columnVisibility, [column]: visible })
  }

  const getCSVData = () => {
    const headers = [
      { label: "Nombre", key: "nombre" },
      { label: "Teléfono", key: "telefono" },
      { label: "Email", key: "email" },
      { label: "Dirección", key: "direccion" },
      { label: "Vehículos", key: "vehiculos" },
      { label: "Última Visita", key: "ultimaVisita" },
      { label: "Estado", key: "estado" },
    ]

    const data = clientesData.map((cliente) => ({
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      email: cliente.email,
      direccion: cliente.direccion,
      vehiculos: cliente.vehiculos,
      ultimaVisita: cliente.ultimaVisita,
      estado: cliente.estado,
    }))

    return { headers, data }
  }

  // Función para manejar la creación exitosa de un cliente
  const handleClienteCreated = (nuevoCliente: any) => {
    const clienteConId = {
      ...nuevoCliente,
      id: Math.max(...clientesData.map((c) => c.id)) + 1,
      vehiculos: 0,
      ultimaVisita: new Date().toLocaleDateString("es-ES"),
      estado: "Activo",
    }

    setClientesData((prev) => [...prev, clienteConId])
    filterClientes(searchTerm, selectedEstado)

    toast({
      title: "Cliente creado",
      description: "El cliente se ha creado correctamente.",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Gestione los clientes registrados en el sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsFormModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Cliente
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex w-full md:w-auto items-center gap-2">
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar clientes..."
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
                checked={selectedEstado === "inactivo"}
                onCheckedChange={() => handleEstadoChange("inactivo")}
              >
                Inactivo
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex w-full md:w-auto items-center gap-2">
          <Select value={pageSize.toString()} onValueChange={(value) => handlePageSizeChange(Number(value))}>
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Mostrar" />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((size) => (
                <SelectItem key={size} value={size.toString()}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              const csvData = getCSVData()
              const csvContent = [
                csvData.headers.map((h) => h.label).join(","),
                ...csvData.data.map((row) => csvData.headers.map((h) => `"${row[h.key]}"`).join(",")),
              ].join("\n")

              const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
              const link = document.createElement("a")
              const url = URL.createObjectURL(blob)
              link.setAttribute("href", url)
              link.setAttribute("download", "clientes.csv")
              link.style.visibility = "hidden"
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)

              toast({
                title: "Descarga exitosa",
                description: "El archivo CSV se ha descargado correctamente.",
              })
            }}
          >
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
              <DropdownMenuLabel>Columnas</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Object.entries(columnVisibility).map(([column, visible]) => (
                <DropdownMenuCheckboxItem
                  key={column}
                  checked={visible}
                  onCheckedChange={(isChecked) => handleColumnVisibilityChange(column, isChecked)}
                >
                  {column.charAt(0).toUpperCase() + column.slice(1)}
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
              {columnVisibility.nombre && <TableHead>Nombre</TableHead>}
              {columnVisibility.telefono && <TableHead>Teléfono</TableHead>}
              {columnVisibility.email && <TableHead>Email</TableHead>}
              {columnVisibility.direccion && <TableHead>Dirección</TableHead>}
              {columnVisibility.vehiculos && <TableHead>Vehículos</TableHead>}
              {columnVisibility.ultimaVisita && <TableHead>Última Visita</TableHead>}
              {columnVisibility.estado && <TableHead>Estado</TableHead>}
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredClientes.length > 0 ? (
              filteredClientes.map((cliente) => (
                <TableRow key={cliente.id}>
                  {columnVisibility.nombre && <TableCell className="font-medium">{cliente.nombre}</TableCell>}
                  {columnVisibility.telefono && <TableCell>{cliente.telefono}</TableCell>}
                  {columnVisibility.email && <TableCell>{cliente.email}</TableCell>}
                  {columnVisibility.direccion && <TableCell>{cliente.direccion}</TableCell>}
                  {columnVisibility.vehiculos && <TableCell>{cliente.vehiculos}</TableCell>}
                  {columnVisibility.ultimaVisita && <TableCell>{cliente.ultimaVisita}</TableCell>}
                  {columnVisibility.estado && (
                    <TableCell>
                      <Badge variant={cliente.estado === "Activo" ? "default" : "outline"}>{cliente.estado}</Badge>
                    </TableCell>
                  )}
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
                        <DropdownMenuCheckboxItem>Ver vehículos</DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem>Ver historial</DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem className="text-red-600">Eliminar</DropdownMenuCheckboxItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No se encontraron clientes
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-end space-x-2 py-4">
        <Button variant="outline" size="sm" disabled={page === 1} onClick={() => handlePageChange(page - 1)}>
          Anterior
        </Button>
        <Button variant="outline" size="sm" className="px-4">
          {page}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page * pageSize >= totalClientes}
          onClick={() => handlePageChange(page + 1)}
        >
          Siguiente
        </Button>
      </div>

      {/* Modal de formulario de cliente */}
      <ClienteFormModal open={isFormModalOpen} onOpenChange={setIsFormModalOpen} onSuccess={handleClienteCreated} />
    </div>
  )
}
