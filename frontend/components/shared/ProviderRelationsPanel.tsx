"use client"

import { X, AlertTriangle, CheckCircle } from "lucide-react"

interface ProviderRelationsPanelProps {
  providerId: string
  providerName: string
  onClose: () => void
}

export default function ProviderRelationsPanel({ providerId, providerName, onClose }: ProviderRelationsPanelProps) {
  const relatedProjects = [
    {
      id: 1,
      nombre: "Hospital Regional Cusco",
      entidad: "Gobierno Regional Cusco",
      nivelAlerta: "verde",
      estado: "En ejecución",
      monto: 2500000,
    },
    {
      id: 3,
      nombre: "Colegio Secundario Lima Norte",
      entidad: "Municipalidad Lima Norte",
      nivelAlerta: "rojo",
      estado: "En ejecución",
      monto: 1800000,
    },
    {
      id: 7,
      nombre: "Puente Vehicular Tacna",
      entidad: "Gobierno Regional Tacna",
      nivelAlerta: "amarillo",
      estado: "Completado",
      monto: 3200000,
    },
  ]

  const getAlertBadge = (nivel: string) => {
    switch (nivel) {
      case "verde":
        return (
          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Sin alertas
          </span>
        )
      case "amarillo":
        return (
          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Observaciones
          </span>
        )
      case "rojo":
        return (
          <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Crítico
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-end">
      <div className="bg-white h-full w-full max-w-2xl shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-[#009E52] to-[#00C270] px-6 py-4 flex items-center justify-between shadow-md z-10">
          <div>
            <h2 className="text-xl font-bold text-white">Proyectos Relacionados</h2>
            <p className="text-green-100 text-sm">{providerName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <p className="text-gray-700 text-sm">
              Este proveedor participa en <span className="font-bold text-gray-900">{relatedProjects.length}</span>{" "}
              proyectos del Estado.
            </p>
            <p className="text-gray-600 text-sm mt-1">
              Monto total contratado:{" "}
              <span className="font-bold text-gray-900">
                S/ {relatedProjects.reduce((sum, p) => sum + p.monto, 0).toLocaleString()}
              </span>
            </p>
          </div>

          {/* Projects table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Proyecto</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Entidad</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Nivel de Alerta</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Estado</th>
                </tr>
              </thead>
              <tbody>
                {relatedProjects.map((project) => (
                  <tr key={project.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <p className="text-sm font-semibold text-gray-900">{project.nombre}</p>
                      <p className="text-xs text-gray-600">S/ {project.monto.toLocaleString()}</p>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">{project.entidad}</td>
                    <td className="py-3 px-4">{getAlertBadge(project.nivelAlerta)}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                        {project.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Alert summary */}
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-yellow-900">
                  {relatedProjects.filter((p) => p.nivelAlerta !== "verde").length} proyecto(s) con observaciones
                </p>
                <p className="text-sm text-yellow-800 mt-1">
                  Se recomienda revisar el historial de validaciones de este proveedor antes de aprobar nuevos items.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
