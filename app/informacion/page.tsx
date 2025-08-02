import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Car, Users, Wrench, DollarSign, FileText, BarChart3 } from "lucide-react"

export default function InformacionPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Volver al inicio
                </Link>
              </Button>
              <h1 className="text-2xl font-bold">Información del Sistema</h1>
            </div>
            <Button asChild>
              <Link href="/dashboard">Acceder al Dashboard</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Sistema Integral de Gestión Automotriz</h2>
            <p className="text-lg text-muted-foreground">
              Descubre todas las funcionalidades que Fixpoint ofrece para optimizar tu taller mecánico
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-blue-600" />
                  Gestión de Clientes
                </CardTitle>
                <CardDescription>Administra toda la información de tus clientes de manera eficiente</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Registro completo de datos personales</li>
                  <li>• Historial de servicios realizados</li>
                  <li>• Seguimiento de vehículos por cliente</li>
                  <li>• Comunicación directa y recordatorios</li>
                </ul>
                <Button className="w-full mt-4" asChild>
                  <Link href="/dashboard/clientes">Ver Clientes</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Car className="h-5 w-5 mr-2 text-green-600" />
                  Control de Vehículos
                </CardTitle>
                <CardDescription>Mantén un registro detallado de todos los vehículos</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Información técnica completa</li>
                  <li>• Historial de mantenimientos</li>
                  <li>• Alertas de servicios programados</li>
                  <li>• Documentación y fotografías</li>
                </ul>
                <Button className="w-full mt-4" asChild>
                  <Link href="/dashboard/vehiculos">Ver Vehículos</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Wrench className="h-5 w-5 mr-2 text-orange-600" />
                  Órdenes de Trabajo
                </CardTitle>
                <CardDescription>Gestiona todas las intervenciones y reparaciones</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Creación de órdenes detalladas</li>
                  <li>• Seguimiento de estado en tiempo real</li>
                  <li>• Asignación de mecánicos</li>
                  <li>• Control de tiempos y costos</li>
                </ul>
                <Button className="w-full mt-4" asChild>
                  <Link href="/dashboard/intervenciones">Ver Intervenciones</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2 text-purple-600" />
                  Control Financiero
                </CardTitle>
                <CardDescription>Administra gastos, ingresos y facturación</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Registro de gastos operativos</li>
                  <li>• Generación de facturas</li>
                  <li>• Control de pagos pendientes</li>
                  <li>• Análisis de rentabilidad</li>
                </ul>
                <Button className="w-full mt-4" asChild>
                  <Link href="/dashboard/gastos">Ver Gastos</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-red-600" />
                  Facturación
                </CardTitle>
                <CardDescription>Sistema completo de facturación electrónica</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Facturas profesionales automáticas</li>
                  <li>• Múltiples métodos de pago</li>
                  <li>• Seguimiento de cobros</li>
                  <li>• Reportes fiscales</li>
                </ul>
                <Button className="w-full mt-4" asChild>
                  <Link href="/dashboard/facturacion">Ver Facturación</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-indigo-600" />
                  Reportes y Análisis
                </CardTitle>
                <CardDescription>Obtén insights valiosos de tu negocio</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Dashboards interactivos</li>
                  <li>• Métricas de rendimiento</li>
                  <li>• Análisis de tendencias</li>
                  <li>• Exportación de datos</li>
                </ul>
                <Button className="w-full mt-4" asChild>
                  <Link href="/dashboard/reportes">Ver Reportes</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">¿Listo para comenzar?</h3>
            <p className="text-muted-foreground mb-6">
              Accede al sistema y comienza a optimizar la gestión de tu taller mecánico
            </p>
            <Button size="lg" asChild>
              <Link href="/dashboard">Acceder al Dashboard</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
