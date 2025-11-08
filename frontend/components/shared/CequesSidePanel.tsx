"use client"

import { X, ExternalLink, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getRelationshipsByEntity } from "@/lib/mocks/relationships"

interface CequesSidePanelProps {
  entityId: string
  entityName: string
  entityType: "supplier" | "contractor" | "official" | "worker"
  onClose: () => void
}

export function CequesSidePanel({ entityId, entityName, entityType, onClose }: CequesSidePanelProps) {
  const relationships = getRelationshipsByEntity(entityId)
  const totalAmount = relationships.reduce((sum, r) => sum + r.totalAmount, 0)
  const totalAlerts = relationships.reduce((sum, r) => sum + r.alertCount, 0)

  const entityTypeLabels = {
    supplier: "Proveedor",
    contractor: "Contratista",
    official: "Funcionario",
    worker: "Trabajador",
  }

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="text-xs font-medium text-purple-200 mb-1">{entityTypeLabels[entityType]}</div>
            <h3 className="text-lg font-bold">{entityName}</h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-white/10 rounded-lg p-2">
            <div className="text-xs text-purple-200">Total Contratado</div>
            <div className="text-lg font-bold">S/ {(totalAmount / 1000000).toFixed(2)}M</div>
          </div>
          <div className="bg-white/10 rounded-lg p-2">
            <div className="text-xs text-purple-200">Proyectos</div>
            <div className="text-lg font-bold">{relationships.length}</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Proyectos Relacionados (Ceques)</h4>
          <p className="text-xs text-gray-500">Otros proyectos donde participa esta entidad</p>
        </div>

        <div className="space-y-3">
          {relationships.map((rel) => (
            <div
              key={`${rel.projectId}-${rel.contractDate}`}
              className="border border-gray-200 rounded-lg p-3 hover:border-purple-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h5 className="text-sm font-medium text-gray-900">{rel.projectName}</h5>
                  <p className="text-xs text-gray-500 mt-1">
                    Contrato: {new Date(rel.contractDate).toLocaleDateString("es-PE")}
                  </p>
                </div>
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0" title="Ver proyecto">
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>

              <div className="flex items-center justify-between mt-2">
                <div className="text-sm font-semibold text-purple-700">S/ {(rel.totalAmount / 1000).toFixed(0)}K</div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      rel.status === "active"
                        ? "bg-green-100 text-green-700"
                        : rel.status === "completed"
                          ? "bg-gray-100 text-gray-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {rel.status === "active" ? "Activo" : rel.status === "completed" ? "Completado" : "Suspendido"}
                  </span>
                  {rel.alertCount > 0 && (
                    <span className="flex items-center gap-1 text-xs text-red-600">
                      <AlertTriangle className="h-3 w-3" />
                      {rel.alertCount}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {totalAlerts > 0 && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-red-700">
              <AlertTriangle className="h-4 w-4" />
              <span className="font-medium">
                {totalAlerts} alerta{totalAlerts > 1 ? "s" : ""} activa{totalAlerts > 1 ? "s" : ""} en proyectos
                relacionados
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CequesSidePanel
