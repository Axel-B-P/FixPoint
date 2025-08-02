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
import { GastoFormModal } from "@/components/gastos/gasto-form-modal"
import { useToast } from "@/components/ui/use-toast"

// Datos iniciales para gastos
const initialGastosData = [
  {
    id: 1,
    concepto: "Compra de repuestos",
    categoria: "Inventario",
    proveedor: "AutoPartes S.A.",
    fecha: "15/04/2024",
    monto: "$500.00",
    estado: "Pagado",
    metodo: "Transferencia",
  },
  {
    id: 2,
    concepto: "Pago de servicios",
    categoria: "Servicios",
    proveedor: "Compañía Eléctrica",
    fecha: "10/04/2024",
    monto: "$120.00",
    estado: "Pagado",
    metodo: "Débito automático",
  },
  {
    id: 3,
    concepto: "Salarios",
    categoria: "Personal",
    proveedor: "Empleados",
    fecha: "01/04/2024",
    monto: "$2,500.00",
    estado: "Pagado",
    metodo: "Transferencia",
  },
  {
    id: 4,
    concepto: "Herramientas nuevas",
    categoria: "Equipamiento",
    proveedor: "Herramientas Pro",
    fecha: "05/04/2024",
    monto: "$350.00",
    estado: "Pendiente",
    metodo: "Crédito",
  },
  {
    id: 5,
    concepto: "Alquiler local",
    categoria: "Instalaciones",
    proveedor: "Inmobiliaria XYZ",
    fecha: "02/04/2024",
    monto: "$800.00",
    estado: "Pagado",
    metodo: "Transferencia",
  },
  {
    id: 6,
    concepto: "Publicidad",
    categoria: "Marketing",
    proveedor: "Agencia Digital",
    fecha: "12/04/2024",
    monto: "$150.00",
    estado: "Pendiente",
    metodo: "Tarjeta",
  },
]

export default function GastosPage() {
  const [gastosData, setGastosData] = useState(initialGastosData)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredGastos, setFilteredGastos] = useState(initialGastosData)
  const [selectedCategoria, setSelectedCategoria] = useState("todas")
  const [selectedEstado, setSelectedEstado] = useState("todos")
  const [isFormModalOpen, setIsFormModalOpen] = useState(false)
  const { toast } = useToast()

  // Filtrar gastos basado en término de búsqueda, categoría y estado
  const handleSearch = (term: string) => {
    setSearchTerm(term)
    filterGastos(term, selectedCategoria, selectedEstado)
  }

  const handleCategoriaChange = (categoria: string) => {
    setSelectedCategoria(categoria)
    filterGastos(searchTerm, categoria, selectedEstado)
  }

  const handleEstadoChange = (estado: string) => {
    setSelectedEstado(estado)
    filterGastos(searchTerm, selectedCategoria, estado)
  }

  const filterGastos = (term: string, categoria: string, estado: string) => {
    let filtered = gastosData

    // Filtrar por término de búsqueda
    if (term) {
      filtered = filtered.filter(
        (gasto) =>
          gasto.concepto.toLowerCase().includes(term.toLowerCase()) ||
          gasto.proveedor.toLowerCase().includes(term.toLowerCase()),
      )
    }

    // Filtrar por categoría
    if (categoria !== "todas") {
      filtered = filtered.filter((gasto) => gasto.categoria.toLowerCase() === categoria.toLowerCase())
    }

    // Filtrar por estado
    if (estado !== "todos") {
      filtered = filtered.filter((gasto) => gasto.estado.toLowerCase() === estado.toLowerCase())
    }

    setFilteredGastos(filtered)
  }

  // Función para manejar la creación exitosa de un gasto
  const handleGastoCreated = (nuevoGasto: any) => {
    const gastoConId = {
      ...nuevoGasto,
      id: Math.max(...gastosData.map((g) => g.id)) + 1,
      monto: nuevoGasto.monto ? `$${nuevoGasto.monto}` : "$0.00",
    }

    setGastosData((prev) => [...prev, gastoConId])
    filterGastos(searchTerm, selectedCategoria, selectedEstado)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gastos</h1>
          <p className="text-muted-foreground">Gestione los gastos operativos del taller</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsFormModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Gasto
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex w-full md:w-auto items-center gap-2">
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar gastos..."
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
              <DropdownMenuLabel className="font-normal">Categoría</DropdownMenuLabel>
              <DropdownMenuCheckboxItem
                checked={selectedCategoria === "todas"}
                onCheckedChange={() => handleCategoriaChange("todas")}
              >
                Todas
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedCategoria === "inventario"}
                onCheckedChange={() => handleCategoriaChange("inventario")}
              >
                Inventario
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedCategoria === "servicios"}
                onCheckedChange={() => handleCategoriaChange("servicios")}
              >
                Servicios
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedCategoria === "personal"}
                onCheckedChange={() => handleCategoriaChange("personal")}
              >
                Personal
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedCategoria === "equipamiento"}
                onCheckedChange={() => handleCategoriaChange("equipamiento")}
              >
                Equipamiento
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedCategoria === "instalaciones"}
                onCheckedChange={() => handleCategoriaChange("instalaciones")}
              >
                Instalaciones
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedCategoria === "marketing"}
                onCheckedChange={() => handleCategoriaChange("marketing")}
              >
                Marketing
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
                checked={selectedEstado === "pagado"}
                onCheckedChange={() => handleEstadoChange("pagado")}
              >
                Pagado
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={selectedEstado === "pendiente"}
                onCheckedChange={() => handleEstadoChange("pendiente")}
              >
                Pendiente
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
              <TableHead>Concepto</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Proveedor</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Método de Pago</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredGastos.length > 0 ? (
              filteredGastos.map((gasto) => (
                <TableRow key={gasto.id}>
                  <TableCell className="font-medium">{gasto.concepto}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{gasto.categoria}</Badge>
                  </TableCell>
                  <TableCell>{gasto.proveedor}</TableCell>
                  <TableCell>{gasto.fecha}</TableCell>
                  <TableCell>{gasto.monto}</TableCell>
                  <TableCell>
                    <Badge variant={gasto.estado === "Pagado" ? "default" : "secondary"}>{gasto.estado}</Badge>
                  </TableCell>
                  <TableCell>{gasto.metodo}</TableCell>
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
                        <DropdownMenuCheckboxItem>Registrar pago</DropdownMenuCheckboxItem>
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
                  No se encontraron gastos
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

      {/* Modal de formulario de gasto */}
      <GastoFormModal open={isFormModalOpen} onOpenChange={setIsFormModalOpen} onSuccess={handleGastoCreated} />
    </div>
  )
}
