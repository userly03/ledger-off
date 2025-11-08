"use client"

import {
  X,
  Building2,
  Hash,
  CheckCircle,
  AlertTriangle,
  Shield,
  Network,
  ExternalLink,
  Clock,
  ArrowLeft,
} from "lucide-react"
import { motion } from "framer-motion"
import { getRelationshipsByEntity } from "@/lib/mocks/relationships"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface TraceabilityPanelProps {
  supplierRUC: string
  supplierName: string
  projectId: number
  onClose: () => void
}

export default function TraceabilityPanel({ supplierRUC, supplierName, projectId, onClose }: TraceabilityPanelProps) {
  const router = useRouter()

  const allRelationships = getRelationshipsByEntity(`sup-${supplierRUC.slice(-1)}`)
  const relationships = allRelationships.filter((rel) => rel.projectId === `proj-${projectId}`)

  const validationHistory = [
    {
      hash: "a3f5b2c8d1e4f7a9b3c6d2e5f8a1b4c7",
      timestamp: "15/01/2025 14:32:18",
      action: "Registro de compra validado",
      signers: ["Colegio de Ingenieros", "MEF"],
      status: "valid" as const,
    },
    {
      hash: "b7e2c5d8f1a4b7c0d3e6f9a2b5c8d1e4",
      timestamp: "12/01/2025 10:15:42",
      action: "Contrato registrado",
      signers: ["Colegio de Ingenieros"],
      status: "valid" as const,
    },
    {
      hash: "c9d4e7f0a3b6c9d2e5f8a1b4c7d0e3f6",
      timestamp: "08/01/2025 16:45:30",
      action: "Entrega de materiales",
      signers: ["Pendiente"],
      status: "pending" as const,
    },
  ]

  const totalAlerts = relationships.reduce((sum, r) => sum + r.alertCount, 0)
  const activeProjects = relationships.filter((r) => r.status === "active").length
  const totalAmount = relationships.reduce((sum, r) => sum + r.totalAmount, 0)

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed right-0 top-0 h-full w-full md:w-[35%] bg-white shadow-xl border-l border-gray-200 z-50 overflow-y-auto"
    >
      <div className="sticky top-0 bg-gradient-to-r from-[#6B21A8] to-purple-700 text-white p-6 z-10 shadow-md">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <button
              onClick={onClose}
              className="text-gray-200 hover:text-white text-sm font-medium mb-3 flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al Proyecto
            </button>
            <div className="flex items-center gap-2 mb-2">
              <Network className="w-6 h-6" />
              <h2 className="text-xl font-bold">Trazabilidad del Bloque</h2>
            </div>
            <p className="text-sm opacity-90 leading-relaxed">Conexiones y validaciones del proyecto actual</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-purple-800 p-2 rounded-lg transition-colors"
            aria-label="Cerrar panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <section>
          <div className="bg-purple-50 rounded-xl p-5 border border-purple-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-purple-600 p-2 rounded-lg">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold text-purple-900">Entidad</h3>
            </div>
            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-1">Proveedor</div>
                <div className="text-base font-semibold text-gray-900">{supplierName}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-1">RUC</div>
                <div className="font-mono text-sm text-gray-800">{supplierRUC}</div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-purple-200">
                <div className="text-center">
                  <div className="text-xs text-purple-600 mb-1">Contratos</div>
                  <div className="text-xl font-bold text-purple-700">{relationships.length}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-purple-600 mb-1">Activos</div>
                  <div className="text-xl font-bold text-green-600">{activeProjects}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-purple-600 mb-1">Alertas</div>
                  <div className="text-xl font-bold text-red-600">{totalAlerts}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gray-100 p-2 rounded-lg">
                <Hash className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Hash del Bloque</h3>
            </div>
            <div className="font-mono text-xs bg-gray-50 p-4 rounded-lg break-all text-gray-700 mb-4 border border-gray-200">
              {validationHistory[0].hash}...
            </div>
            <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg border border-green-200">
              <span className="text-sm font-semibold text-gray-700">Estado de Integridad</span>
              <span className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" />
                Válido
              </span>
            </div>
          </div>
        </section>

        <section>
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gray-100 p-2 rounded-lg">
                <Building2 className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Conexiones</h3>
            </div>
            {relationships.length > 0 ? (
              <div className="space-y-3">
                {relationships.map((rel) => (
                  <div
                    key={rel.projectId}
                    className={`p-4 rounded-lg border-l-4 ${
                      rel.alertCount > 0
                        ? "bg-red-50 border-red-500 border border-red-200"
                        : "bg-gray-50 border-gray-300 border border-gray-200"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 text-sm mb-1">{rel.projectName}</div>
                        <div className="text-xs text-gray-600 space-y-0.5">
                          <div>Monto: S/ {rel.totalAmount.toLocaleString("es-PE")}</div>
                          <div>Contrato: {rel.contractDate}</div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            rel.status === "active"
                              ? "bg-green-100 text-green-800"
                              : rel.status === "completed"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {rel.status === "active"
                            ? "Activo"
                            : rel.status === "completed"
                              ? "Completado"
                              : "Suspendido"}
                        </span>
                        {rel.alertCount > 0 && (
                          <span className="bg-red-100 text-red-800 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {rel.alertCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-600 italic bg-gray-50 p-4 rounded-lg border border-gray-200">
                No hay contratos registrados en este proyecto.
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gray-100 p-2 rounded-lg">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Validaciones (W-de-N)</h3>
            </div>
            <div className="space-y-3">
              {validationHistory.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-lg border ${
                    item.status === "pending"
                      ? "bg-yellow-50 border-yellow-300 border-l-4 border-l-yellow-500"
                      : "bg-gray-50 border-gray-200 border-l-4 border-l-green-500"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-gray-900 mb-1">{item.action}</div>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.timestamp}
                      </div>
                    </div>
                    {item.status === "valid" ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <Clock className="w-5 h-5 text-yellow-600" />
                    )}
                  </div>
                  <div className="text-xs text-gray-700 mb-1">
                    <span className="font-semibold">Firmantes:</span> {item.signers.join(", ")}
                  </div>
                  <div className="text-xs font-mono text-gray-500 bg-white p-2 rounded border border-gray-200 mt-2">
                    {item.hash}...
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {totalAlerts > 0 && (
          <section>
            <div className="bg-red-50 rounded-xl p-5 border border-red-300 shadow-sm border-l-4 border-l-red-500">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-red-100 p-2 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-red-900">Alertas</h3>
              </div>
              <div className="space-y-2">
                <div className="text-sm font-semibold text-red-800">
                  Se detectaron {totalAlerts} alerta{totalAlerts > 1 ? "s" : ""} en los contratos de este proveedor.
                </div>
                <div className="text-xs text-red-700 leading-relaxed">
                  Revisar historial de cumplimiento y validaciones pendientes en el proyecto actual.
                </div>
              </div>
            </div>
          </section>
        )}

        <Link
          href="/audit"
          className="w-full mt-4 bg-purple-700 hover:bg-purple-800 text-white rounded-lg py-2 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          Ver Cadena Completa
        </Link>

        {/* Summary Stats */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-5 border border-purple-200 shadow-sm">
          <div className="text-sm font-bold text-purple-900 mb-3">Resumen de Trazabilidad</div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-1">Monto Total</div>
              <div className="text-xl font-bold text-purple-700">S/ {totalAmount.toLocaleString("es-PE")}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-1">Validaciones</div>
              <div className="text-xl font-bold text-green-600">{validationHistory.length}</div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-purple-200 text-xs text-purple-700 leading-relaxed">
            Todas las transacciones están registradas en la cadena de bloques Fractal Ledger con trazabilidad completa y
            transparencia radical.
          </div>
        </div>
      </div>
    </motion.div>
  )
}
