// Datos simulados para los gráficos del dashboard
export const ingresosPorServicioData = {
  "24h": [
    { servicio: "Cambio de aceite", ingresos: 45000, cantidad: 3, color: "#3b82f6" },
    { servicio: "Frenos", ingresos: 120000, cantidad: 2, color: "#ef4444" },
    { servicio: "Diagnóstico", ingresos: 35000, cantidad: 1, color: "#10b981" },
  ],
  "7d": [
    { servicio: "Cambio de aceite", ingresos: 315000, cantidad: 21, color: "#3b82f6" },
    { servicio: "Frenos", ingresos: 840000, cantidad: 14, color: "#ef4444" },
    { servicio: "Diagnóstico", ingresos: 245000, cantidad: 7, color: "#10b981" },
    { servicio: "Suspensión", ingresos: 420000, cantidad: 6, color: "#f59e0b" },
    { servicio: "Transmisión", ingresos: 560000, cantidad: 4, color: "#8b5cf6" },
    { servicio: "Motor", ingresos: 980000, cantidad: 7, color: "#ec4899" },
  ],
  "30d": [
    { servicio: "Cambio de aceite", ingresos: 1350000, cantidad: 90, color: "#3b82f6" },
    { servicio: "Frenos", ingresos: 3600000, cantidad: 60, color: "#ef4444" },
    { servicio: "Diagnóstico", ingresos: 1050000, cantidad: 30, color: "#10b981" },
    { servicio: "Suspensión", ingresos: 1800000, cantidad: 25, color: "#f59e0b" },
    { servicio: "Transmisión", ingresos: 2400000, cantidad: 17, color: "#8b5cf6" },
    { servicio: "Motor", ingresos: 4200000, cantidad: 30, color: "#ec4899" },
    { servicio: "Aire acondicionado", ingresos: 900000, cantidad: 15, color: "#06b6d4" },
  ],
  "90d": [
    { servicio: "Cambio de aceite", ingresos: 4050000, cantidad: 270, color: "#3b82f6" },
    { servicio: "Frenos", ingresos: 10800000, cantidad: 180, color: "#ef4444" },
    { servicio: "Diagnóstico", ingresos: 3150000, cantidad: 90, color: "#10b981" },
    { servicio: "Suspensión", ingresos: 5400000, cantidad: 75, color: "#f59e0b" },
    { servicio: "Transmisión", ingresos: 7200000, cantidad: 51, color: "#8b5cf6" },
    { servicio: "Motor", ingresos: 12600000, cantidad: 90, color: "#ec4899" },
    { servicio: "Aire acondicionado", ingresos: 2700000, cantidad: 45, color: "#06b6d4" },
    { servicio: "Eléctrico", ingresos: 1800000, cantidad: 30, color: "#84cc16" },
  ],
  "1y": [
    { servicio: "Cambio de aceite", ingresos: 16200000, cantidad: 1080, color: "#3b82f6" },
    { servicio: "Frenos", ingresos: 43200000, cantidad: 720, color: "#ef4444" },
    { servicio: "Diagnóstico", ingresos: 12600000, cantidad: 360, color: "#10b981" },
    { servicio: "Suspensión", ingresos: 21600000, cantidad: 300, color: "#f59e0b" },
    { servicio: "Transmisión", ingresos: 28800000, cantidad: 204, color: "#8b5cf6" },
    { servicio: "Motor", ingresos: 50400000, cantidad: 360, color: "#ec4899" },
    { servicio: "Aire acondicionado", ingresos: 10800000, cantidad: 180, color: "#06b6d4" },
    { servicio: "Eléctrico", ingresos: 7200000, cantidad: 120, color: "#84cc16" },
    { servicio: "Carrocería", ingresos: 14400000, cantidad: 90, color: "#f97316" },
  ],
}

export const statsData = {
  "24h": {
    totalIngresos: 200000,
    vehiculosAtendidos: 6,
    intervenciones: 8,
    clientesNuevos: 2,
  },
  "7d": {
    totalIngresos: 3360000,
    vehiculosAtendidos: 42,
    intervenciones: 56,
    clientesNuevos: 18,
  },
  "30d": {
    totalIngresos: 14400000,
    vehiculosAtendidos: 180,
    intervenciones: 240,
    clientesNuevos: 72,
  },
  "90d": {
    totalIngresos: 43200000,
    vehiculosAtendidos: 540,
    intervenciones: 720,
    clientesNuevos: 216,
  },
  "1y": {
    totalIngresos: 172800000,
    vehiculosAtendidos: 2160,
    intervenciones: 2880,
    clientesNuevos: 864,
  },
}

export const ingresosMensualesData = [
  { mes: "Ene", ingresos: 12600000, gastos: 8400000 },
  { mes: "Feb", ingresos: 14400000, gastos: 9600000 },
  { mes: "Mar", ingresos: 16200000, gastos: 10800000 },
  { mes: "Abr", ingresos: 13500000, gastos: 9000000 },
  { mes: "May", ingresos: 18000000, gastos: 12000000 },
  { mes: "Jun", ingresos: 15300000, gastos: 10200000 },
  { mes: "Jul", ingresos: 19800000, gastos: 13200000 },
  { mes: "Ago", ingresos: 17100000, gastos: 11400000 },
  { mes: "Sep", ingresos: 20700000, gastos: 13800000 },
  { mes: "Oct", ingresos: 16200000, gastos: 10800000 },
  { mes: "Nov", ingresos: 18900000, gastos: 12600000 },
  { mes: "Dic", ingresos: 22500000, gastos: 15000000 },
]

export function filterDataByPeriod(period: string) {
  return {
    ingresosPorServicio:
      ingresosPorServicioData[period as keyof typeof ingresosPorServicioData] || ingresosPorServicioData["7d"],
    stats: statsData[period as keyof typeof statsData] || statsData["7d"],
  }
}
