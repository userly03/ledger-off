"use client"

import { useState, useMemo } from "react"
import { ChevronLeft, Search, CheckCircle, AlertCircle, XCircle, FileText } from "lucide-react"
import { mockItemValidations } from "@/lib/mocks/validations"

interface ValidatorHistoryPanelProps {
  onBack: () => void
}

interface HistoryRecord {
  date: string
  item: string
  validator: string
  status: "approved" | "observed" | "rejected"
  comment: string
  project: string
}

export default function ValidatorHistoryPanel({ onBack }: ValidatorHistoryPanelProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "approved" | "observed" | "rejected">("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const allRecords = useMemo<HistoryRecord[]>(() => {
    const records: HistoryRecord[] = []
    mockItemValidations.forEach((item) => {
      item.validators.forEach((validator) => {
        records.push({
          date: validator.date,
          item: item.itemId,
          validator: validator.name,
          status: validator.status,
          comment: validator.comment,
          project: "Construcción de Hospital Regional Cusco", // Mock project name
        })
      })
    })
    // Sort by date descending
    return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [])

  const summary = useMemo(() => {
    const total = allRecords.length
    const approved = allRecords.filter((r) => r.status === "approved").length
    const observed = allRecords.filter((r) => r.status === "observed").length
    const rejected = allRecords.filter((r) => r.status === "rejected").length
    return { total, approved, observed, rejected }
  }, [allRecords])

  const filteredRecords = useMemo(() => {
    let filtered = allRecords

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (record) =>
          record.item.toLowerCase().includes(query) ||
          record.validator.toLowerCase().includes(query) ||
          record.project.toLowerCase().includes(query),
      )
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((record) => record.status === filterStatus)
    }

    return filtered
  }, [allRecords, searchQuery, filterStatus])

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage)
  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredRecords.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredRecords, currentPage])

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleFilterChange = (status: "all" | "approved" | "observed" | "rejected") => {
    setFilterStatus(status)
    setCurrentPage(1)
  }

  const StatusBadge = ({ status }: { status: "approved" | "observed" | "rejected" }) => {
    const styles = {
      approved: "bg-green-100 text-green-800 border-green-300",
      observed: "bg-yellow-100 text-yellow-800 border-yellow-300",
      rejected: "bg-red-100 text-red-800 border-red-300",
    }
    const icons = {
      approved: <CheckCircle className="w-4 h-4" />,
      observed: <AlertCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
    }
    const labels = {
      approved: "Aprobado",
      observed: "Observado",
      rejected: "Rechazado",
    }

    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${styles[status]}`}
      >
        {icons[status]}
        {labels[status]}
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              aria-label="Volver"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">Historial de Validaciones</h1>
              <p className="text-green-100 text-sm">Registro completo de validaciones procesadas</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-800">{summary.total}</div>
              <div className="text-sm text-gray-600">Total Validaciones</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{summary.approved}</div>
              <div className="text-sm text-gray-600">Aprobadas</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{summary.observed}</div>
              <div className="text-sm text-gray-600">Observadas</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{summary.rejected}</div>
              <div className="text-sm text-gray-600">Rechazadas</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Buscar por ítem, validador o proyecto..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Status filter dropdown */}
            <div className="flex gap-2">
              <button
                onClick={() => handleFilterChange("all")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === "all" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => handleFilterChange("approved")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === "approved"
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Aprobados
              </button>
              <button
                onClick={() => handleFilterChange("observed")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === "observed"
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Observados
              </button>
              <button
                onClick={() => handleFilterChange("rejected")}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === "rejected"
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Rechazados
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ítem
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Validador
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comentario
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedRecords.length > 0 ? (
                  paginatedRecords.map((record, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(record.date).toLocaleDateString("es-PE", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-400" />
                          {record.item}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{record.validator}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={record.status} />
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-md truncate">{record.comment}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No se encontraron validaciones que coincidan con los filtros aplicados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Mostrando {Math.min((currentPage - 1) * itemsPerPage + 1, filteredRecords.length)} -{" "}
                {Math.min(currentPage * itemsPerPage, filteredRecords.length)} de {filteredRecords.length} validaciones
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Anterior
                </button>
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === page
                          ? "bg-green-600 text-white"
                          : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-sm text-gray-600">
          Mostrando {filteredRecords.length} de {summary.total} validaciones
          {filterStatus !== "all" && ` (filtrado por: ${filterStatus})`}
        </div>
      </main>
    </div>
  )
}
