"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Wrench, Shield, BarChart3, Car, Users, FileText, DollarSign } from "lucide-react"

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="h-6 w-6" />
            <span className="text-xl font-bold">Fixpoint</span>
          </div>
          <nav className="hidden md:flex gap-6">
            <Link href="#caracteristicas" className="text-sm font-medium transition-colors hover:text-primary">
              Características
            </Link>
            <Link href="#beneficios" className="text-sm font-medium transition-colors hover:text-primary">
              Beneficios
            </Link>
            <Link href="#contacto" className="text-sm font-medium transition-colors hover:text-primary">
              Contacto
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button>Acceder al Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 bg-gradient-to-b from-muted/50 to-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center text-center max-w-3xl mx-auto">
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none mb-6">
                Gestión integral para su taller mecánico
              </h1>
              <p className="max-w-[800px] text-muted-foreground md:text-xl mb-8">
                Fixpoint es la solución completa para administrar todos los aspectos de su taller, desde el registro de
                vehículos hasta la facturación y reportes financieros.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/dashboard">
                  <Button size="lg">Comenzar ahora</Button>
                </Link>
                <Link href="#demo">
                  <Button size="lg" variant="outline">
                    Ver demostración
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12">
          <div className="container px-4 md:px-6">
            <div className="aspect-video max-w-5xl mx-auto bg-muted rounded-xl flex items-center justify-center">
              <div className="text-muted-foreground flex flex-col items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M9.5 9v6l5-3z" />
                </svg>
                <span>Vista previa del dashboard</span>
              </div>
            </div>
          </div>
        </section>

        <section id="caracteristicas" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  Características principales
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Todo lo que necesita para gestionar su taller mecánico de manera eficiente
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 py-12 md:grid-cols-2 lg:grid-cols-3">
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-6 shadow-sm">
                <Car className="h-12 w-12 text-primary" />
                <h3 className="text-xl font-bold">Registro de Vehículos</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Gestione todos los vehículos con detalles completos y búsqueda avanzada
                </p>
                <Button variant="outline" className="mt-4" onClick={() => window.open("/dashboard/vehiculos", "_self")}>
                  Ver más
                </Button>
              </div>
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-6 shadow-sm">
                <Wrench className="h-12 w-12 text-primary" />
                <h3 className="text-xl font-bold">Gestión de Intervenciones</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Asigne y monitoree reparaciones y mantenimientos con facilidad
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => window.open("/dashboard/intervenciones", "_self")}
                >
                  Ver más
                </Button>
              </div>
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-6 shadow-sm">
                <Users className="h-12 w-12 text-primary" />
                <h3 className="text-xl font-bold">Registro de Clientes</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Mantenga perfiles detallados de clientes con historial completo
                </p>
                <Button variant="outline" className="mt-4" onClick={() => window.open("/dashboard/clientes", "_self")}>
                  Ver más
                </Button>
              </div>
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-6 shadow-sm">
                <FileText className="h-12 w-12 text-primary" />
                <h3 className="text-xl font-bold">Facturación de Servicios</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Genere facturas detalladas y envíelas directamente a sus clientes
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => window.open("/dashboard/facturacion", "_self")}
                >
                  Ver más
                </Button>
              </div>
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-6 shadow-sm">
                <DollarSign className="h-12 w-12 text-primary" />
                <h3 className="text-xl font-bold">Control de Gastos</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Registre y monitoree todos los gastos operativos del taller
                </p>
                <Button variant="outline" className="mt-4" onClick={() => window.open("/dashboard/gastos", "_self")}>
                  Ver más
                </Button>
              </div>
              <div className="flex flex-col items-center space-y-2 rounded-lg border p-6 shadow-sm">
                <BarChart3 className="h-12 w-12 text-primary" />
                <h3 className="text-xl font-bold">Reportes Financieros</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Obtenga informes detallados sobre la recaudación y rendimiento
                </p>
                <Button variant="outline" className="mt-4" onClick={() => window.open("/dashboard/reportes", "_self")}>
                  Ver más
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="beneficios" className="w-full py-12 md:py-24 lg:py-32 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                  Beneficios para su negocio
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Optimice sus operaciones y mejore la rentabilidad de su taller
                </p>
              </div>
            </div>
            <div className="grid gap-6 py-12 lg:grid-cols-2 lg:gap-12 max-w-4xl mx-auto">
              <div className="flex flex-col justify-center space-y-4">
                <ul className="grid gap-6">
                  <li className="flex items-start gap-4">
                    <Shield className="mt-1 h-6 w-6 text-primary flex-shrink-0" />
                    <div>
                      <h3 className="font-bold">Mayor organización</h3>
                      <p className="text-muted-foreground">
                        Mantenga toda la información centralizada y accesible para todo su equipo
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Shield className="mt-1 h-6 w-6 text-primary flex-shrink-0" />
                    <div>
                      <h3 className="font-bold">Ahorro de tiempo</h3>
                      <p className="text-muted-foreground">
                        Automatice procesos repetitivos y enfóquese en lo que realmente importa
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Shield className="mt-1 h-6 w-6 text-primary flex-shrink-0" />
                    <div>
                      <h3 className="font-bold">Control financiero</h3>
                      <p className="text-muted-foreground">
                        Obtenga visibilidad completa sobre ingresos y gastos para tomar mejores decisiones
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
              <div className="flex flex-col justify-center space-y-4">
                <ul className="grid gap-6">
                  <li className="flex items-start gap-4">
                    <Shield className="mt-1 h-6 w-6 text-primary flex-shrink-0" />
                    <div>
                      <h3 className="font-bold">Mejor servicio al cliente</h3>
                      <p className="text-muted-foreground">
                        Acceda rápidamente al historial de cada cliente para ofrecer un servicio personalizado
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Shield className="mt-1 h-6 w-6 text-primary flex-shrink-0" />
                    <div>
                      <h3 className="font-bold">Facturación profesional</h3>
                      <p className="text-muted-foreground">
                        Genere facturas detalladas que mejoran la imagen profesional de su taller
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <Shield className="mt-1 h-6 w-6 text-primary flex-shrink-0" />
                    <div>
                      <h3 className="font-bold">Escalabilidad</h3>
                      <p className="text-muted-foreground">
                        El sistema crece con su negocio, adaptándose a sus necesidades cambiantes
                      </p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="contacto" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">¿Listo para comenzar?</h2>
                <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Contáctenos hoy mismo para una demostración personalizada
                </p>
              </div>
              <div className="w-full max-w-sm space-y-2">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full">
                    Acceder al sistema
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="w-full border-t py-6 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            © 2024 Fixpoint. Todos los derechos reservados.
          </p>
          <div className="flex gap-4">
            <Link href="#" className="text-sm font-medium transition-colors hover:text-primary">
              Términos
            </Link>
            <Link href="#" className="text-sm font-medium transition-colors hover:text-primary">
              Privacidad
            </Link>
            <Link href="#" className="text-sm font-medium transition-colors hover:text-primary">
              Contacto
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
