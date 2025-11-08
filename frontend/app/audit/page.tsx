"use client"

import { useState, useMemo, useEffect } from "react"
import {
  Search,
  Filter,
  Shield,
  Network,
  X,
  CheckCircle,
  AlertTriangle,
  Clock,
  FileText,
  Package,
  Truck,
  ArrowLeft,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { getBlocks, type ValidationBlock } from "@/lib/mocks/validation-blocks"
import { PaginationBar } from "@/components/shared/PaginationBar"
import { useRouter } from "next/navigation"

export default function AuditPage() {
  const router = useRouter()

  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("")
  const [typeFilter, setTypeFilter] = useState<string>("")
  const [page, setPage] = useState(1)
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null)
  const itemsPerPage = 10

  const [validationBlocks, setValidationBlocks] = useState<ValidationBlock[]>(getBlocks())

  useEffect(() => {
    const interval = setInterval(() => {
      const blocks = getBlocks()
      setValidationBlocks(blocks)
      console.log("[Fractal Audit] Bloques actualizados:", blocks.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "fractal_validation_blocks") {
        const blocks = getBlocks()
        setValidationBlocks(blocks)
        console.log("[Fractal Audit] Storage event - bloques sincronizados:", blocks.length)
      }
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [])

  const filteredRecords = useMemo(() => {
    if (!validationBlocks || !Array.isArray(validationBlocks)) return []

    return validationBlocks.filter((block) => {
      if (!block.entidadEmisora || !block.projectName) {
        console.warn("[Audit] Missing fields in block:", block)
      }

      const matchesSearch =
        searchQuery === "" ||
        (block.projectName ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        block.hashOriginal.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (block.entidadEmisora ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        block.validadores.some((v) => v.nombre?.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesStatus =
        statusFilter === "" ||
        (statusFilter === "Válido" && block.status === "validado") ||
        (statusFilter === "Pendiente" && block.status === "pendiente_revision") ||
        (statusFilter === "Con discrepancia" && (block.status === "rechazado" || block.status === "observado"))

      const matchesType = typeFilter === "" || block.type === typeFilter

      return matchesSearch && matchesStatus && matchesType
    })
  }, [validationBlocks, searchQuery, statusFilter, typeFilter])

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage)
  const paginatedRecords = filteredRecords.slice((page - 1) * itemsPerPage, page * itemsPerPage)

  if (!validationBlocks || !Array.isArray(validationBlocks)) {
    console.error("[v0] validationBlocks is undefined or invalid:", validationBlocks)
    return (
      <main className="p-10 text-center text-gray-600">Error: No se pudieron cargar los bloques de validación.</main>
    )
  }

  console.log("[v0] validationBlocks loaded:", validationBlocks.length, "blocks")

  const handleFilterChange = (setter: (value: string) => void, value: string) => {
    setter(value)
    setPage(1)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "validado":
        return "text-green-600 bg-green-50 border-green-200"
      case "pendiente_revision":
        return "text-yellow-600 bg-yellow-50 border-yellow-200"
      case "rechazado":
      case "observado":
        return "text-red-600 bg-red-50 border-red-200"
      default:
        return "text-gray-600 bg-gray-50 border-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "validado":
        return <CheckCircle className="w-4 h-4" />
      case "pendiente_revision":
        return <Clock className="w-4 h-4" />
      case "rechazado":
      case "observado":
        return <AlertTriangle className="w-4 h-4" />
      default:
        return null
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Compra":
        return <Package className="w-4 h-4" />
      case "Entrega":
        return <Truck className="w-4 h-4" />
      case "Documento":
        return <FileText className="w-4 h-4" />
      default:
        return null
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-800 p-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => router.back()}
          className="text-gray-600 hover:text-purple-700 text-sm font-medium mb-4 flex items-center gap-1 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Auditoría
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-200">
          <div className="flex items-center gap-4">
            <div className="bg-purple-600 p-3 rounded-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Cadena Completa - Auditoría Global</h1>
              <p className="text-gray-600 text-sm mt-1">
                Vista nacional de trazabilidad Ceques y validaciones de Fractal Ledger
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-sm sticky top-0 z-20 mb-6 border border-gray-200">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por entidad, hash o validador…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => handleFilterChange(setStatusFilter, e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            >
              <option value="">Todos los estados</option>
              <option value="Válido">Válido</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Con discrepancia">Con discrepancia</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => handleFilterChange(setTypeFilter, e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            >
              <option value="">Todos los tipos</option>
              <option value="Compra">Compra</option>
              <option value="Entrega">Entrega</option>
              <option value="Documento">Documento</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 mb-6">
          {!Array.isArray(paginatedRecords) || paginatedRecords.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
              <p className="text-gray-500">No se encontraron registros que coincidan con los filtros.</p>
            </div>
          ) : (
            paginatedRecords.map((block) => (
              <motion.div
                key={block.hashOriginal}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-5 border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedRecord(block)}
                title={`Proyecto: ${block.projectName ?? "Proyecto no especificado"}`} // Added hover tooltip
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {block.entidadEmisora ?? "Entidad no especificada"}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-medium ${
                          block.status === "validado"
                            ? "text-green-600 bg-green-50 border-green-200"
                            : block.status === "pendiente_revision"
                              ? "text-yellow-600 bg-yellow-50 border-yellow-200"
                              : "text-red-600 bg-red-50 border-red-200"
                        }`}
                      >
                        {getStatusIcon(block.status)}
                        {block.status === "validado"
                          ? "Válido"
                          : block.status === "pendiente_revision"
                            ? "Pendiente"
                            : "Con discrepancia"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{block.projectName ?? "Proyecto no especificado"}</p>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        {getTypeIcon(block.type)}
                        <span>{block.type}</span>
                      </div>
                      <div>📅 {new Date(block.fechaEmision).toLocaleDateString("es-PE")}</div>
                      <div className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                        🔗 {block.hashOriginal.substring(0, 8)}...{block.hashOriginal.substring(56, 64)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {block.validadores.filter((v) => v.decision === "aprobado").length}/{block.validadores.length}{" "}
                        validaciones
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="flex flex-wrap gap-1 justify-end">
                      {block.validadores.map((validator) => (
                        <span
                          key={validator.rol}
                          className={`px-2 py-1 text-xs font-medium rounded border ${
                            validator.decision === "aprobado"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : validator.decision === "rechazado"
                                ? "bg-red-50 text-red-700 border-red-200"
                                : validator.decision === "observado"
                                  ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                  : "bg-gray-50 text-gray-700 border-gray-200"
                          }`}
                        >
                          {validator.rol}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {totalPages > 1 && <PaginationBar page={page} totalPages={totalPages} onPageChange={setPage} />}

        <section className="p-6 rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-white shadow-lg mt-8">
          <header className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 p-2 rounded-lg">
                <Network className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-purple-800">Red de Conexiones Fractal (Ceques)</h3>
            </div>
            <span className="text-xs text-purple-500 italic font-medium px-3 py-1 bg-purple-100 rounded-full">
              Módulo en desarrollo
            </span>
          </header>

          <div className="flex flex-col items-center justify-center gap-4 py-10">
            {/* Mock network layout with animated nodes */}
            <div className="relative w-56 h-40">
              {/* Top center node */}
              <div className="absolute w-6 h-6 bg-purple-500 rounded-full animate-pulse top-0 left-1/2 -translate-x-1/2 shadow-lg border-2 border-purple-300"></div>
              {/* Bottom left node */}
              <div className="absolute w-6 h-6 bg-purple-400 rounded-full animate-pulse bottom-0 left-4 shadow-lg border-2 border-purple-300"></div>
              {/* Bottom right node */}
              <div className="absolute w-6 h-6 bg-purple-400 rounded-full animate-pulse bottom-0 right-4 shadow-lg border-2 border-purple-300"></div>

              {/* Connection lines */}
              <svg
                className="absolute inset-0 w-full h-full"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="2"
                strokeDasharray="6 4"
              >
                <line x1="50%" y1="12" x2="16%" y2="calc(100% - 12px)" />
                <line x1="50%" y1="12" x2="84%" y2="calc(100% - 12px)" />
                <line x1="16%" y1="calc(100% - 12px)" x2="84%" y2="calc(100% - 12px)" />
              </svg>
            </div>

            <div className="text-center max-w-2xl space-y-2">
              <p className="text-sm font-medium text-purple-700">
                Visualización interactiva de las conexiones vivas entre entidades, proveedores y validadores
              </p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Este módulo mostrará las relaciones trazables del bloque actual dentro de la red nacional de Fractal
                Ledger, permitiendo explorar visualmente cómo cada entidad se conecta con otras a través de
                transacciones validadas y contratos relacionados.
              </p>
            </div>

            {/* Future integration hint */}
            <div className="flex items-center gap-2 text-xs text-purple-600 bg-purple-50 px-4 py-2 rounded-full border border-purple-200">
              <Shield className="w-4 h-4" />
              <span>Próximamente: Grafo interactivo con React Flow / D3.js</span>
            </div>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {selectedRecord && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 z-30"
              onClick={() => setSelectedRecord(null)}
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full md:w-[40%] bg-white shadow-2xl z-40 overflow-y-auto"
            >
              <div className="sticky top-0 bg-purple-700 text-white p-6 flex items-center justify-between z-10">
                <h2 className="text-xl font-bold">Detalle del Bloque</h2>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-2 hover:bg-purple-600 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Hash completo */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Hash Completo</h3>
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <p className="font-mono text-xs text-gray-800 break-all">{selectedRecord.hashOriginal}</p>
                  </div>
                </div>

                {/* Entidad / Proyecto */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Entidad / Proyecto</h3>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="font-semibold text-gray-900">
                      {selectedRecord.entidadEmisora ?? "Entidad no especificada"}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {selectedRecord.projectName ?? "Proyecto no especificado"}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-500">Tipo:</span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded border border-purple-200">
                        {getTypeIcon(selectedRecord.type)}
                        {selectedRecord.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-500">Fecha de emisión:</span>
                      <span className="text-xs text-gray-700">
                        {new Date(selectedRecord.fechaEmision).toLocaleDateString("es-PE")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Estado de integridad */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Estado de Integridad</h3>
                  <div className={`p-4 rounded-lg border ${getStatusColor(selectedRecord.status)}`}>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(selectedRecord.status)}
                      <span className="font-semibold">{selectedRecord.status}</span>
                    </div>
                  </div>
                </div>

                {/* Historial W-de-N */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">
                    Historial de Validación (W-de-N) -{" "}
                    {selectedRecord.validadores.filter((v) => v.decision === "aprobado").length}/
                    {selectedRecord.validadores.length} aprobados
                  </h3>
                  <div className="space-y-2">
                    {selectedRecord.validadores.map((validator, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="font-semibold text-sm text-gray-900">{validator.nombre}</p>
                            <p className="text-xs text-gray-600">{validator.institucion}</p>
                            <p className="text-xs text-gray-500 mt-1">{validator.timestamp}</p>
                          </div>
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                        </div>
                        <div className="mt-2 bg-white p-2 rounded border border-gray-200">
                          <p className="font-mono text-xs text-gray-700 break-all">{validator.firma}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contratos relacionados */}
                {selectedRecord.contratosRelacionados?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Contratos Relacionados</h3>
                    <div className="space-y-2">
                      {selectedRecord.contratosRelacionados.map((contract, index) => (
                        <div key={index} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                          <p className="font-semibold text-sm text-gray-900">{contract.nombre}</p>
                          <div className="flex items-center justify-between mt-1">
                            <p className="text-xs text-gray-600">
                              Fecha: {new Date(contract.fecha).toLocaleDateString("es-PE")}
                            </p>
                            <p className="text-sm font-semibold text-purple-700">
                              S/ {contract.monto.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ver en Mapa Ceques */}
                <button className="w-full bg-purple-700 hover:bg-purple-800 text-white rounded-lg py-3 text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                  <Network className="w-5 h-5" />
                  Ver en Mapa Ceques
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  )
}
