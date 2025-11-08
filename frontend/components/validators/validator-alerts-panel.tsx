"use client"

import { useState, useMemo } from "react"
import { ChevronLeft, AlertTriangle, Search, ChevronRight } from "lucide-react"
import { getBlocks } from "@/lib/mocks/validation-blocks"

interface ValidatorAlertsPanelProps {
  onBack: () => void
  onViewProject: (projectId: number, context: { from: string; type: string; alertType: string }) => void
}

export default function ValidatorAlertsPanel({ onBack, onViewProject }: ValidatorAlertsPanelProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterLevel, setFilterLevel] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [reviewedAlerts, setReviewedAlerts] = useState<Set<number>>(new Set())
  const alertsPerPage = 5

  const alerts = useMemo(() => {
    const validationBlocks = getBlocks()

    const generatedAlerts: Array<{
      id: number
      projectId: number
      projectName: string
      type: string
      alertType: string
      description: string
      date: string
      level: string
    }> = []

    const rejectedBlocks = validationBlocks.filter((b) => b.status === "con_discrepancia")
    const observedBlocks = validationBlocks.filter((b) => b.status === "en_revision")

    rejectedBlocks.forEach((block, idx) => {
      generatedAlerts.push({
        id: idx + 1,
        projectId: Number.parseInt(block.projectId),
        projectName: block.projectName,
        type: "critico",
        alertType: `Bloque con discrepancia: ${block.type}`,
        description: `${block.descripcion || "Sin descripción"} - Requiere atención inmediata`,
        date: block.emittedAt.split("T")[0],
        level: "critico",
      })
    })

    observedBlocks.forEach((block, idx) => {
      generatedAlerts.push({
        id: rejectedBlocks.length + idx + 1,
        projectId: Number.parseInt(block.projectId),
        projectName: block.projectName,
        type: "alerta",
        alertType: `Bloque en revisión: ${block.type}`,
        description: `${block.descripcion || "Sin descripción"} - En proceso de validación`,
        date: block.emittedAt.split("T")[0],
        level: "alerta",
      })
    })

    return generatedAlerts
  }, [])

  const filteredAlerts = useMemo(() => {
    let filtered = alerts

    if (searchQuery) {
      filtered = filtered.filter(
        (a) =>
          a.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          a.alertType.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    if (filterLevel !== "all") {
      filtered = filtered.filter((a) => a.level === filterLevel)
    }

    return filtered
  }, [alerts, searchQuery, filterLevel])

  const paginatedAlerts = useMemo(() => {
    const start = (currentPage - 1) * alertsPerPage
    return filteredAlerts.slice(start, start + alertsPerPage)
  }, [filteredAlerts, currentPage])

  const totalPages = Math.ceil(filteredAlerts.length / alertsPerPage)

  const criticalCount = alerts.filter((a) => a.level === "critico").length
  const alertCount = alerts.filter((a) => a.level === "alerta").length

  const handleMarkAsReviewed = (alertId: number) => {
    setReviewedAlerts((prev) => {
      const newSet = new Set(prev)
      newSet.add(alertId)
      return newSet
    })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Alertas y Observaciones</h1>
                <p className="text-green-100 text-sm">Revisar alertas críticas y de observación</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Alertas Críticas</p>
                <p className="text-3xl font-bold text-red-600">{criticalCount}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Alertas de Observación</p>
                <p className="text-3xl font-bold text-yellow-600">{alertCount}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 font-medium">Total de Alertas</p>
                <p className="text-3xl font-bold text-green-600">{alerts.length}</p>
              </div>
              <AlertTriangle className="w-10 h-10 text-green-500" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por proyecto o tipo de alerta..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <select
              value={filterLevel}
              onChange={(e) => {
                setFilterLevel(e.target.value)
                setCurrentPage(1)
              }}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">Todos los niveles</option>
              <option value="critico">Crítico</option>
              <option value="alerta">Alerta</option>
            </select>
          </div>

          {filterLevel !== "all" && (
            <div className="mt-3 flex items-center gap-2">
              <span className="text-sm text-gray-600">Filtro activo:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  filterLevel === "critico"
                    ? "bg-red-100 text-red-700"
                    : filterLevel === "alerta"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-gray-100 text-gray-700"
                }`}
              >
                {filterLevel === "critico" ? "Crítico" : "Alerta"}
              </span>
            </div>
          )}
        </div>

        {/* Alerts List */}
        <div className="space-y-4">
          {paginatedAlerts.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <AlertTriangle className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-600 font-medium">No se encontraron alertas con esos criterios.</p>
            </div>
          ) : (
            paginatedAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`bg-white rounded-xl shadow-md p-6 border-l-4 transition-all ${
                  alert.level === "critico"
                    ? "border-red-500"
                    : alert.level === "alerta"
                      ? "border-yellow-500"
                      : "border-gray-300"
                } ${reviewedAlerts.has(alert.id) ? "opacity-50" : ""}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          alert.level === "critico"
                            ? "bg-red-100 text-red-700"
                            : alert.level === "alerta"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {alert.level === "critico" ? "CRÍTICO" : "ALERTA"}
                      </span>
                      {reviewedAlerts.has(alert.id) && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                          Revisada
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{alert.alertType}</h3>
                    <p className="text-sm text-gray-600 mb-2">{alert.projectName}</p>
                    <p className="text-sm text-gray-700">{alert.description}</p>
                    <p className="text-xs text-gray-500 mt-2">Fecha: {alert.date}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() =>
                      onViewProject(alert.projectId, {
                        from: "alerts",
                        type: alert.type,
                        alertType: alert.alertType,
                      })
                    }
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
                  >
                    Ver Proyecto Completo
                  </button>
                  {!reviewedAlerts.has(alert.id) && (
                    <button
                      onClick={() => handleMarkAsReviewed(alert.id)}
                      className="bg-gray-200 text-gray-700 py-2 px-4 rounded-lg text-sm font-semibold hover:bg-gray-300 transition-colors"
                    >
                      Marcar como Revisada
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 bg-white rounded-xl shadow-md p-4">
            <p className="text-sm text-gray-600">
              Mostrando {(currentPage - 1) * alertsPerPage + 1}–
              {Math.min(currentPage * alertsPerPage, filteredAlerts.length)} de {filteredAlerts.length} alertas
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>
              <span className="px-4 py-2 text-sm font-medium text-gray-700">
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 rounded border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
              >
                Siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
