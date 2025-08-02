"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Plus, Edit, Trash2, Save, X } from "lucide-react"
import type { AlertThreshold } from "@/lib/alert-system"

interface AlertThresholdManagerProps {
  thresholds: AlertThreshold[]
  onUpdate: () => void
}

export function AlertThresholdManager({ thresholds, onUpdate }: AlertThresholdManagerProps) {
  const { toast } = useToast()
  const [editingThreshold, setEditingThreshold] = useState<AlertThreshold | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const defaultThreshold: Omit<AlertThreshold, "id"> = {
    name: "",
    metric: "response_time",
    operator: "greater_than",
    value: 0,
    severity: "medium",
    enabled: true,
    channels: [{ type: "toast", config: {}, enabled: true }],
    cooldown: 5,
    description: "",
  }

  const handleSave = async (threshold: AlertThreshold) => {
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_threshold", threshold }),
      })

      toast({
        title: "Umbral guardado",
        description: "La configuración del umbral se ha actualizado correctamente.",
      })

      setEditingThreshold(null)
      setIsDialogOpen(false)
      onUpdate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar el umbral.",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (thresholdId: string) => {
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_threshold", thresholdId }),
      })

      toast({
        title: "Umbral eliminado",
        description: "El umbral ha sido eliminado correctamente.",
      })

      onUpdate()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el umbral.",
        variant: "destructive",
      })
    }
  }

  const openEditDialog = (threshold?: AlertThreshold) => {
    if (threshold) {
      setEditingThreshold(threshold)
    } else {
      setEditingThreshold({
        ...defaultThreshold,
        id: `threshold_${Date.now()}`,
      } as AlertThreshold)
    }
    setIsDialogOpen(true)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getMetricLabel = (metric: string) => {
    const labels = {
      response_time: "Tiempo de Respuesta",
      cache_hit_rate: "Cache Hit Rate",
      error_rate: "Tasa de Errores",
      total_operations: "Total Operaciones",
    }
    return labels[metric as keyof typeof labels] || metric
  }

  const getOperatorLabel = (operator: string) => {
    const labels = {
      greater_than: "Mayor que",
      less_than: "Menor que",
      equals: "Igual a",
    }
    return labels[operator as keyof typeof labels] || operator
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Configuración de Umbrales</CardTitle>
              <CardDescription>Gestiona los umbrales que activan las alertas automáticas</CardDescription>
            </div>
            <Button onClick={() => openEditDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Umbral
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {thresholds.map((threshold) => (
              <div key={threshold.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium">{threshold.name}</h4>
                    <Badge className={getSeverityColor(threshold.severity)}>{threshold.severity.toUpperCase()}</Badge>
                    <Switch
                      checked={threshold.enabled}
                      onCheckedChange={async (enabled) => {
                        const updated = { ...threshold, enabled }
                        await handleSave(updated)
                      }}
                    />
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getMetricLabel(threshold.metric)} {getOperatorLabel(threshold.operator)} {threshold.value}
                    {threshold.metric === "response_time" && "ms"}
                    {threshold.metric === "cache_hit_rate" && "%"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Cooldown: {threshold.cooldown} minutos | Canales:{" "}
                    {threshold.channels.filter((c) => c.enabled).length}
                  </div>
                  {threshold.description && (
                    <div className="text-sm text-muted-foreground mt-1">{threshold.description}</div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEditDialog(threshold)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDelete(threshold.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}

            {thresholds.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No hay umbrales configurados</p>
                <Button className="mt-4" onClick={() => openEditDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Crear Primer Umbral
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dialog para editar/crear umbrales */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingThreshold?.name ? "Editar Umbral" : "Nuevo Umbral"}</DialogTitle>
            <DialogDescription>Configura las condiciones que activarán las alertas automáticas</DialogDescription>
          </DialogHeader>

          {editingThreshold && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre</Label>
                  <Input
                    id="name"
                    value={editingThreshold.name}
                    onChange={(e) =>
                      setEditingThreshold({
                        ...editingThreshold,
                        name: e.target.value,
                      })
                    }
                    placeholder="Ej: Tiempo de respuesta alto"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metric">Métrica</Label>
                  <Select
                    value={editingThreshold.metric}
                    onValueChange={(value: any) =>
                      setEditingThreshold({
                        ...editingThreshold,
                        metric: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="response_time">Tiempo de Respuesta</SelectItem>
                      <SelectItem value="cache_hit_rate">Cache Hit Rate</SelectItem>
                      <SelectItem value="error_rate">Tasa de Errores</SelectItem>
                      <SelectItem value="total_operations">Total Operaciones</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="operator">Operador</Label>
                  <Select
                    value={editingThreshold.operator}
                    onValueChange={(value: any) =>
                      setEditingThreshold({
                        ...editingThreshold,
                        operator: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="greater_than">Mayor que</SelectItem>
                      <SelectItem value="less_than">Menor que</SelectItem>
                      <SelectItem value="equals">Igual a</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="value">Valor</Label>
                  <Input
                    id="value"
                    type="number"
                    value={editingThreshold.value}
                    onChange={(e) =>
                      setEditingThreshold({
                        ...editingThreshold,
                        value: Number.parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="severity">Severidad</Label>
                  <Select
                    value={editingThreshold.severity}
                    onValueChange={(value: any) =>
                      setEditingThreshold({
                        ...editingThreshold,
                        severity: value,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="critical">Crítica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cooldown">Cooldown (minutos)</Label>
                <Input
                  id="cooldown"
                  type="number"
                  value={editingThreshold.cooldown}
                  onChange={(e) =>
                    setEditingThreshold({
                      ...editingThreshold,
                      cooldown: Number.parseInt(e.target.value) || 5,
                    })
                  }
                  min="1"
                  max="60"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción (opcional)</Label>
                <Input
                  id="description"
                  value={editingThreshold.description || ""}
                  onChange={(e) =>
                    setEditingThreshold({
                      ...editingThreshold,
                      description: e.target.value,
                    })
                  }
                  placeholder="Descripción del umbral y cuándo se activa"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="enabled"
                  checked={editingThreshold.enabled}
                  onCheckedChange={(enabled) =>
                    setEditingThreshold({
                      ...editingThreshold,
                      enabled,
                    })
                  }
                />
                <Label htmlFor="enabled">Umbral activo</Label>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button onClick={() => editingThreshold && handleSave(editingThreshold)}>
              <Save className="h-4 w-4 mr-2" />
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
