"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  ImageIcon,
  Download,
  Package,
  Wrench,
  Users,
  Briefcase,
  Building2,
  GraduationCap,
  Stethoscope,
  Search,
} from "lucide-react"
import { mockProjects } from "@/lib/mocks/projects"
import { getRelationshipsByProject } from "@/lib/mocks/relationships"
import ProviderRelationsPanel from "@components/shared/ProviderRelationsPanel"


interface ValidatorProjectDetailProps {
  projectId: number
  onBack: () => void
  fromAlerts?: boolean
  alertType?: string
  alertTypeDescription?: string
}

const mockEvidences: Record<number, Array<{ id: number; type: string; name: string; uploadDate: string }>> = {
  1: [
    { id: 1, type: "pdf", name: "Factura_Cemento_001.pdf", uploadDate: "2025-01-15" },
    { id: 2, type: "pdf", name: "Guia_Remision_001.pdf", uploadDate: "2025-01-15" },
    { id: 3, type: "image", name: "Foto_Entrega_001.jpg", uploadDate: "2025-01-16" },
  ],
  2: [
    { id: 4, type: "pdf", name: "Cotizacion_Acero.pdf", uploadDate: "2025-01-10" },
    { id: 5, type: "image", name: "Certificado_Calidad.jpg", uploadDate: "2025-01-10" },
  ],
  3: [{ id: 6, type: "pdf", name: "Factura_Ladrillos.pdf", uploadDate: "2025-01-12" }],
  4: [
    { id: 7, type: "pdf", name: "Contrato_Alquiler_Excavadora.pdf", uploadDate: "2025-01-08" },
    { id: 8, type: "pdf", name: "Certificado_Operador.pdf", uploadDate: "2025-01-08" },
    { id: 9, type: "image", name: "Foto_Maquinaria.jpg", uploadDate: "2025-01-09" },
  ],
  5: [{ id: 10, type: "pdf", name: "Factura_Mezcladora.pdf", uploadDate: "2025-01-14" }],
  6: [
    { id: 11, type: "pdf", name: "CV_Ingeniero.pdf", uploadDate: "2025-01-05" },
    { id: 12, type: "pdf", name: "Contrato_Servicios.pdf", uploadDate: "2025-01-05" },
  ],
  7: [{ id: 13, type: "pdf", name: "Planilla_Maestros.pdf", uploadDate: "2025-01-07" }],
  8: [
    { id: 14, type: "pdf", name: "Planilla_Operarios.pdf", uploadDate: "2025-01-11" },
    { id: 15, type: "pdf", name: "Certificados_Trabajo.pdf", uploadDate: "2025-01-11" },
  ],
  9: [{ id: 16, type: "pdf", name: "Cotizacion_Transporte.pdf", uploadDate: "2025-01-13" }],
  10: [
    { id: 17, type: "pdf", name: "Contrato_Andamios.pdf", uploadDate: "2025-01-06" },
    { id: 18, type: "image", name: "Foto_Instalacion.jpg", uploadDate: "2025-01-06" },
  ],
}

const mockCategoryItems = {
  Materiales: [
    {
      id: 1,
      nombre: "Cemento Portland Tipo I",
      proveedor: "Cementos Lima",
      cantidad: "500 bolsas",
      precioUnitario: "S/ 28.50",
      estado: "Rechazado", // Critical
    },
    {
      id: 2,
      nombre: 'Acero corrugado 1/2"',
      proveedor: "Aceros Arequipa",
      cantidad: "2000 kg",
      precioUnitario: "S/ 4.20/kg",
      estado: "Sin validar",
    },
    {
      id: 3,
      nombre: "Ladrillo King Kong",
      proveedor: "Ladrillos del Sur",
      cantidad: "10000 unid",
      precioUnitario: "S/ 0.85",
      estado: "Observado",
    },
    {
      id: 11,
      nombre: "Arena gruesa",
      proveedor: "Agregados SAC",
      cantidad: "50 m³",
      precioUnitario: "S/ 45/m³",
      estado: "Aprobado",
    },
    {
      id: 12,
      nombre: "Piedra chancada",
      proveedor: "Agregados SAC",
      cantidad: "80 m³",
      precioUnitario: "S/ 55/m³",
      estado: "Aprobado",
    },
    {
      id: 13,
      nombre: "Fierro de construcción 3/8",
      proveedor: "Aceros Arequipa",
      cantidad: "1500 kg",
      precioUnitario: "S/ 4.10/kg",
      estado: "Sin validar",
    },
    {
      id: 14,
      nombre: "Alambre negro #8",
      proveedor: "Ferretería Central",
      cantidad: "100 kg",
      precioUnitario: "S/ 6.50/kg",
      estado: "Observado",
    },
    {
      id: 15,
      nombre: "Clavos de acero 3 pulgadas",
      proveedor: "Ferretería Central",
      cantidad: "50 kg",
      precioUnitario: "S/ 8.20/kg",
      estado: "Aprobado",
    },
    {
      id: 16,
      nombre: "Madera tornillo",
      proveedor: "Maderería El Bosque",
      cantidad: "200 pies",
      precioUnitario: "S/ 12/pie",
      estado: "Sin validar",
    },
    {
      id: 17,
      nombre: "Pintura látex blanco",
      proveedor: "Pinturas Unidas",
      cantidad: "100 galones",
      precioUnitario: "S/ 85/galón",
      estado: "Aprobado",
    },
    {
      id: 18,
      nombre: "Tubería PVC 2 pulgadas",
      proveedor: "Tuberías del Norte",
      cantidad: "300 metros",
      precioUnitario: "S/ 18/metro",
      estado: "Rechazado",
    },
    {
      id: 19,
      nombre: "Cemento gris",
      proveedor: "Cementos Pacasmayo",
      cantidad: "300 bolsas",
      precioUnitario: "S/ 27.80",
      estado: "Observado",
    },
  ],
  Maquinaria: [
    {
      id: 4,
      nombre: "Excavadora CAT 320",
      proveedor: "Maquinarias SAC",
      cantidad: "1 unidad",
      precioUnitario: "S/ 15000/mes",
      estado: "Aprobado",
    },
    {
      id: 5,
      nombre: "Mezcladora de concreto",
      proveedor: "Equipos Perú",
      cantidad: "2 unidades",
      precioUnitario: "S/ 3500/mes",
      estado: "Sin validar",
    },
    {
      id: 20,
      nombre: "Retroexcavadora JCB",
      proveedor: "Maquinarias SAC",
      cantidad: "1 unidad",
      precioUnitario: "S/ 12000/mes",
      estado: "Aprobado",
    },
    {
      id: 21,
      nombre: "Compactadora vibradora",
      proveedor: "Equipos Perú",
      cantidad: "2 unidades",
      precioUnitario: "S/ 2500/mes",
      estado: "Observado",
    },
  ],
  Personal: [
    {
      id: 6,
      nombre: "Ingeniero Civil Senior",
      proveedor: "Consultores SAC",
      cantidad: "1 persona",
      precioUnitario: "S/ 8500/mes",
      estado: "Aprobado",
    },
    {
      id: 7,
      nombre: "Maestro de obra",
      proveedor: "Constructora ABC",
      cantidad: "3 personas",
      precioUnitario: "S/ 3200/mes",
      estado: "Aprobado",
    },
    {
      id: 8,
      nombre: "Operario especializado",
      proveedor: "Constructora ABC",
      cantidad: "10 personas",
      precioUnitario: "S/ 2100/mes",
      estado: "Rechazado",
    },
    {
      id: 22,
      nombre: "Técnico electricista",
      proveedor: "Servicios Técnicos",
      cantidad: "2 personas",
      precioUnitario: "S/ 2800/mes",
      estado: "Sin validar",
    },
    {
      id: 23,
      nombre: "Ayudante de construcción",
      proveedor: "Constructora ABC",
      cantidad: "15 personas",
      precioUnitario: "S/ 1500/mes",
      estado: "Aprobado",
    },
  ],
  Servicios: [
    {
      id: 9,
      nombre: "Transporte de materiales",
      proveedor: "Transportes Rápidos",
      cantidad: "50 viajes",
      precioUnitario: "S/ 450/viaje",
      estado: "Sin validar",
    },
    {
      id: 10,
      nombre: "Alquiler de andamios",
      proveedor: "Andamios Perú",
      cantidad: "200 m²",
      precioUnitario: "S/ 12/m²/mes",
      estado: "Aprobado",
    },
    {
      id: 24,
      nombre: "Servicio de topografía",
      proveedor: "Topografía Exacta",
      cantidad: "1 servicio",
      precioUnitario: "S/ 5500",
      estado: "Observado",
    },
  ],
}

export default function ValidatorProjectDetail({
  projectId,
  onBack,
  fromAlerts = false,
  alertType,
  alertTypeDescription,
}: ValidatorProjectDetailProps) {
  const project = mockProjects.find((p) => p.id === projectId)
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)
  const [highlightedCategory, setHighlightedCategory] = useState<string | null>(null)
  const [showProviderPanel, setShowProviderPanel] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState<{ id: string; name: string } | null>(null)

  const [currentView, setCurrentView] = useState<"main" | "evidence" | "validation">("main")
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [validationDecision, setValidationDecision] = useState<"Aprobado" | "Observado" | "Rechazado" | null>(null)
  const [validationComments, setValidationComments] = useState("")

  const [categorySearchTerms, setCategorySearchTerms] = useState<Record<string, string>>({})
  const [categoryPages, setCategoryPages] = useState<Record<string, number>>({})

  useEffect(() => {
    if (fromAlerts && project?.categories) {
      const firstAlertCategory = project.categories.find((cat) => cat.alerts?.critico > 0 || cat.alerts?.alerta > 0)
      if (firstAlertCategory) {
        setExpandedCategory(firstAlertCategory.name)
        setHighlightedCategory(firstAlertCategory.name)
        setTimeout(() => setHighlightedCategory(null), 2000)
      }
    }
  }, [fromAlerts, project])

  const handleViewEvidence = (item: any) => {
    setSelectedItem(item)
    setCurrentView("evidence")
  }

  const handleValidateItem = (item: any) => {
    setSelectedItem(item)
    setValidationDecision(null)
    setValidationComments("")
    setCurrentView("validation")
  }

  const handleBackToMain = () => {
    setCurrentView("main")
    setSelectedItem(null)
    setValidationDecision(null)
    setValidationComments("")
  }

  const handleSaveValidation = () => {
    // Mock save - in real app would call API
    console.log("[v0] Saving validation:", {
      itemId: selectedItem?.id,
      decision: validationDecision,
      comments: validationComments,
    })
    // Return to main view
    handleBackToMain()
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Proyecto no encontrado</h1>
          <p className="text-gray-600 mb-4">No hay datos de proyecto disponibles</p>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Volver al Dashboard
          </button>
        </div>
      </div>
    )
  }

  const categories = project.categories || []
  const totalCriticos = categories.reduce((sum, cat) => sum + (cat.alerts?.critico || 0), 0)
  const totalAlertas = categories.reduce((sum, cat) => sum + (cat.alerts?.alerta || 0), 0)
  const totalItems = categories.reduce((sum, cat) => sum + (cat.items || 0), 0)
  const validatedItems = Math.floor(totalItems * 0.75)
  const progressPercent = totalItems > 0 ? Math.round((validatedItems / totalItems) * 100) : 0

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "Aprobado":
        return "bg-green-100 text-green-800"
      case "Observado":
        return "bg-yellow-100 text-yellow-800"
      case "Rechazado":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getCategoryIcon = (categoryName: string) => {
    switch (categoryName) {
      case "Materiales":
        return <Package className="w-5 h-5 text-green-600" />
      case "Maquinaria":
        return <Wrench className="w-5 h-5 text-green-600" />
      case "Personal":
        return <Users className="w-5 h-5 text-green-600" />
      case "Servicios":
        return <Briefcase className="w-5 h-5 text-green-600" />
      default:
        return <FileText className="w-5 h-5 text-green-600" />
    }
  }

  const getSectorIcon = (sector: string) => {
    switch (sector) {
      case "Salud":
        return <Stethoscope className="w-5 h-5 text-green-600" />
      case "Educación":
        return <GraduationCap className="w-5 h-5 text-green-600" />
      case "Transporte":
        return <Building2 className="w-5 h-5 text-green-600" />
      default:
        return <Building2 className="w-5 h-5 text-green-600" />
    }
  }

  if (currentView === "evidence" && selectedItem) {
    const evidences = mockEvidences[selectedItem.id] || []

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackToMain}
                className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Revisar Evidencias</h1>
                <p className="text-green-100 text-sm">{selectedItem.nombre}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Item details card */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Detalles del Item</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Proveedor</p>
                <p className="text-base font-semibold text-gray-900">{selectedItem.proveedor}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Cantidad</p>
                <p className="text-base font-semibold text-gray-900">{selectedItem.cantidad}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Precio Unitario</p>
                <p className="text-base font-semibold text-gray-900">{selectedItem.precioUnitario}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Estado Actual</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedItem.estado)}`}
                >
                  {selectedItem.estado}
                </span>
              </div>
            </div>
          </div>

          {/* Evidence documents */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Documentos Adjuntos ({evidences.length})</h2>

            {evidences.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No hay evidencias adjuntas para este item</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {evidences.map((evidence) => (
                  <div
                    key={evidence.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        {evidence.type === "pdf" ? (
                          <FileText className="w-6 h-6 text-blue-600" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{evidence.name}</p>
                        <p className="text-xs text-gray-600 mt-1">Subido: {evidence.uploadDate}</p>
                        <button className="mt-2 flex items-center space-x-1 text-sm text-green-600 hover:text-green-700 font-semibold">
                          <Download className="w-4 h-4" />
                          <span>Descargar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Action buttons */}
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={handleBackToMain}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Volver
              </button>
              <button
                onClick={() => handleValidateItem(selectedItem)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Proceder a Validar
              </button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (currentView === "validation" && selectedItem) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-gradient-to-r from-green-600 to-green-700 shadow-lg">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackToMain}
                className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Validar Item</h1>
                <p className="text-green-100 text-sm">{selectedItem.nombre}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-8">
          {/* Item details card */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Detalles del Item</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Proveedor</p>
                <p className="text-base font-semibold text-gray-900">{selectedItem.proveedor}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Cantidad</p>
                <p className="text-base font-semibold text-gray-900">{selectedItem.cantidad}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Precio Unitario</p>
                <p className="text-base font-semibold text-gray-900">{selectedItem.precioUnitario}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Estado Actual</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedItem.estado)}`}
                >
                  {selectedItem.estado}
                </span>
              </div>
            </div>
          </div>

          {/* Validation form */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Decisión de Validación</h2>

            {/* Decision options */}
            <div className="space-y-3 mb-6">
              <button
                onClick={() => setValidationDecision("Aprobado")}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  validationDecision === "Aprobado"
                    ? "border-green-600 bg-green-50"
                    : "border-gray-200 hover:border-green-300"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      validationDecision === "Aprobado" ? "border-green-600 bg-green-600" : "border-gray-300"
                    }`}
                  >
                    {validationDecision === "Aprobado" && <CheckCircle className="w-4 h-4 text-white" />}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Aprobado</p>
                    <p className="text-sm text-gray-600">El item cumple con todos los requisitos</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setValidationDecision("Observado")}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  validationDecision === "Observado"
                    ? "border-yellow-600 bg-yellow-50"
                    : "border-gray-200 hover:border-yellow-300"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      validationDecision === "Observado" ? "border-yellow-600 bg-yellow-600" : "border-gray-300"
                    }`}
                  >
                    {validationDecision === "Observado" && <AlertTriangle className="w-4 h-4 text-white" />}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Observado</p>
                    <p className="text-sm text-gray-600">Requiere correcciones menores o aclaraciones</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setValidationDecision("Rechazado")}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  validationDecision === "Rechazado"
                    ? "border-red-600 bg-red-50"
                    : "border-gray-200 hover:border-red-300"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      validationDecision === "Rechazado" ? "border-red-600 bg-red-600" : "border-gray-300"
                    }`}
                  >
                    {validationDecision === "Rechazado" && <span className="text-white text-xs font-bold">✕</span>}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Rechazado</p>
                    <p className="text-sm text-gray-600">El item no cumple con los requisitos establecidos</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Comments textarea */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Comentarios {validationDecision !== "Aprobado" && <span className="text-red-600">*</span>}
              </label>
              <textarea
                value={validationComments}
                onChange={(e) => setValidationComments(e.target.value)}
                placeholder={
                  validationDecision === "Aprobado"
                    ? "Comentarios adicionales (opcional)"
                    : "Describa las observaciones o razones del rechazo"
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                rows={4}
              />
            </div>

            {/* Action buttons */}
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleBackToMain}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveValidation}
                disabled={!validationDecision || (validationDecision !== "Aprobado" && !validationComments.trim())}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Guardar Validación
              </button>
            </div>
          </div>
        </main>
      </div>
    )
  }

  const sortItemsByPriority = (items: any[]) => {
    const priorityOrder = {
      Rechazado: 1, // Critical (red)
      Observado: 2, // Observed (yellow)
      "Sin validar": 3, // Pending (gray)
      Aprobado: 4, // Approved (green)
    }

    return [...items].sort((a, b) => {
      const priorityA = priorityOrder[a.estado as keyof typeof priorityOrder] || 999
      const priorityB = priorityOrder[b.estado as keyof typeof priorityOrder] || 999
      return priorityA - priorityB
    })
  }

  const getFilteredAndPaginatedItems = (categoryName: string) => {
    const items = mockCategoryItems[categoryName as keyof typeof mockCategoryItems] || []
    const searchTerm = categorySearchTerms[categoryName] || ""
    const currentPage = categoryPages[categoryName] || 1
    const itemsPerPage = 10

    // TODO: Connect to Django REST API for real-time item data
    // const items = await fetch(`/api/projects/${projectId}/categories/${categoryName}/items`)

    // Sort by priority
    const sortedItems = sortItemsByPriority(items)

    // Filter by search term
    const filteredItems = sortedItems.filter(
      (item) =>
        item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.proveedor.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    // Paginate
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const paginatedItems = filteredItems.slice(startIndex, endIndex)

    return {
      items: paginatedItems,
      totalItems: filteredItems.length,
      totalPages: Math.ceil(filteredItems.length / itemsPerPage),
      currentPage,
    }
  }

  const getRowBorderColor = (estado: string) => {
    switch (estado) {
      case "Rechazado":
        return "border-l-4 border-l-[#E63946]" // Red for critical
      case "Observado":
        return "border-l-4 border-l-[#FFD166]" // Yellow for observed
      default:
        return "" // Transparent for normal/approved
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFB] to-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#009E52] via-[#00B56A] to-[#00C270] shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center hover:bg-white/30 transition-all duration-300 hover:scale-105"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {getSectorIcon(project.sector || "")}
                  <h1 className="text-2xl font-semibold text-white">{project.nombre || "Proyecto sin nombre"}</h1>
                </div>
                <p className="text-green-100 text-sm font-normal">Validación técnica de ejecución presupuestal</p>
                <p className="text-green-200 text-xs mt-0.5">{project.codigoSIAF || "Sin código SIAF"}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-md p-6 mb-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Resumen de Validación</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Progreso</p>
                <p className="text-xl font-bold text-gray-900">{progressPercent}%</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Críticos</p>
                <p className="text-xl font-bold text-red-600">{totalCriticos}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Observaciones</p>
                <p className="text-xl font-bold text-yellow-600">{totalAlertas}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Items</p>
                <p className="text-xl font-bold text-gray-900">{totalItems}</p>
              </div>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="bg-gradient-to-r from-[#009E52] to-[#00C270] h-3 rounded-full"
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">
            {validatedItems} de {totalItems} items validados
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-2xl shadow-md p-6 mb-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-green-600" />
            Proveedores Relacionados
          </h2>

          <div className="space-y-3">
            {(() => {
              const relationships = getRelationshipsByProject(projectId.toString())
              // Group by provider
              const providerMap = new Map<string, typeof relationships>()
              relationships.forEach((rel) => {
                const existing = providerMap.get(rel.entityId) || []
                providerMap.set(rel.entityId, [...existing, rel])
              })

              return Array.from(providerMap.entries()).map(([providerId, rels]) => {
                const provider = rels[0]
                const totalProjects = rels.length
                const projectsWithAlerts = rels.filter((r) => r.alertCount > 0).length

                return (
                  <div
                    key={providerId}
                    className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{provider.entityName}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Proveedor participa en <span className="font-semibold text-gray-900">{totalProjects}</span>{" "}
                          proyecto
                          {totalProjects > 1 ? "s" : ""} del Estado.
                        </p>
                        {projectsWithAlerts > 0 && (
                          <p className="text-sm text-yellow-700 font-medium mt-1 flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4" />
                            {projectsWithAlerts} con observaciones
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedProvider({ id: providerId, name: provider.entityName })
                        setShowProviderPanel(true)
                      }}
                      className="mt-3 px-4 py-2 bg-gradient-to-r from-[#009E52] to-[#00C270] text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-300 hover:scale-105"
                    >
                      Ver proyectos relacionados
                    </button>
                  </div>
                )
              })
            })()}
          </div>
        </motion.div>

        {/* Categories */}
        {categories.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-8 text-center">
            <p className="text-gray-600">No hay categorías disponibles para este proyecto</p>
          </div>
        ) : (
          categories.map((category, index) => {
            const criticos = category.alerts?.critico || 0
            const alertas = category.alerts?.alerta || 0
            const hasAlerts = criticos > 0 || alertas > 0
            const isExpanded = expandedCategory === category.name
            const isHighlighted = highlightedCategory === category.name

            const {
              items: categoryItems,
              totalItems,
              totalPages,
              currentPage,
            } = getFilteredAndPaginatedItems(category.name)
            const searchTerm = categorySearchTerms[category.name] || ""

            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                className={`mb-4 rounded-2xl overflow-hidden transition-all duration-300 ${
                  isHighlighted ? "ring-2 ring-[#FFD166] animate-pulse" : ""
                } ${
                  hasAlerts
                    ? "border-l-4 border-l-[#FFD166] bg-gradient-to-r from-yellow-50 to-white shadow-md"
                    : "border border-gray-200 bg-white shadow-sm"
                }`}
              >
                {hasAlerts && (
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-3 text-sm">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <p className="font-medium">
                        ⚠️ Se detectaron {criticos + alertas} ítem{criticos + alertas > 1 ? "s" : ""}{" "}
                        {criticos > 0 && `${criticos} crítico${criticos > 1 ? "s" : ""}`}
                        {criticos > 0 && alertas > 0 && " y "}
                        {alertas > 0 && `${alertas} con observación${alertas > 1 ? "es" : ""}`}. Revise primero los
                        ítems marcados en rojo y amarillo.
                      </p>
                    </div>
                  </div>
                )}

                {/* Category header */}
                <button
                  onClick={() => setExpandedCategory(isExpanded ? null : category.name)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      {getCategoryIcon(category.name)}
                    </div>
                    <div className="text-left">
                      <h3 className="text-lg font-bold text-gray-900">{category.name}</h3>
                      <p className="text-sm text-gray-600">{category.items || 0} items</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {/* Alert badges */}
                    {criticos > 0 && (
                      <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-semibold">
                        🔴 {criticos} crítico{criticos > 1 ? "s" : ""}
                      </span>
                    )}
                    {alertas > 0 && (
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                        🟡 {alertas} observación{alertas > 1 ? "es" : ""}
                      </span>
                    )}
                    {!hasAlerts && (
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                        🟢 OK
                      </span>
                    )}
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-600" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 py-4 border-t border-gray-200 bg-white">
                        <div className="mb-4">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="text"
                              placeholder="Buscar por ítem o proveedor..."
                              value={searchTerm}
                              onChange={(e) => {
                                setCategorySearchTerms({
                                  ...categorySearchTerms,
                                  [category.name]: e.target.value,
                                })
                                // Reset to page 1 when searching
                                setCategoryPages({
                                  ...categoryPages,
                                  [category.name]: 1,
                                })
                              }}
                              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#009E52] focus:border-transparent text-sm"
                            />
                          </div>
                        </div>

                        {/* Contextual message */}
                        {hasAlerts ? (
                          <div className="mb-4 p-4 bg-yellow-50 border-l-4 border-[#FFD166] rounded-lg flex items-start space-x-3">
                            <AlertTriangle className="w-5 h-5 text-[#FFD166] mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-semibold text-gray-900">
                                Esta categoría contiene {criticos + alertas} ítem{criticos + alertas > 1 ? "s" : ""} con
                                alertas.
                              </p>
                              <p className="text-sm text-gray-700 mt-1">Revise las evidencias antes de validar.</p>
                            </div>
                          </div>
                        ) : (
                          <div className="mb-4 p-4 bg-green-50 border-l-4 border-[#009E52] rounded-lg flex items-start space-x-3">
                            <CheckCircle className="w-5 h-5 text-[#009E52] mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-gray-700">Todos los ítems están validados correctamente.</p>
                          </div>
                        )}

                        {/* Items table */}
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Item</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Proveedor</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Cantidad</th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                                  Precio Unit.
                                </th>
                                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Estado</th>
                                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Acciones</th>
                              </tr>
                            </thead>
                            <tbody>
                              {categoryItems.length === 0 ? (
                                <tr>
                                  <td colSpan={6} className="py-8 text-center text-gray-500 text-sm">
                                    No se encontraron ítems que coincidan con la búsqueda
                                  </td>
                                </tr>
                              ) : (
                                categoryItems.map((item) => (
                                  <tr
                                    key={item.id}
                                    className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${getRowBorderColor(item.estado)}`}
                                  >
                                    <td className="py-3 px-4 text-sm text-gray-900">{item.nombre}</td>
                                    <td className="py-3 px-4 text-sm text-gray-600">{item.proveedor}</td>
                                    <td className="py-3 px-4 text-sm text-gray-600">{item.cantidad}</td>
                                    <td className="py-3 px-4 text-sm text-gray-600">{item.precioUnitario}</td>
                                    <td className="py-3 px-4">
                                      <span
                                        className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(item.estado)}`}
                                      >
                                        {item.estado}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-right space-x-2">
                                      <button
                                        onClick={() => handleViewEvidence(item)}
                                        className="px-3 py-1.5 text-sm bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition-all duration-300 hover:scale-105 inline-flex items-center gap-1"
                                      >
                                        <FileText className="w-4 h-4" />
                                        Evidencia
                                      </button>
                                      {item.estado === "Sin validar" && (
                                        <button
                                          onClick={() => handleValidateItem(item)}
                                          className="px-3 py-1.5 text-sm bg-gradient-to-r from-[#009E52] to-[#00C270] text-white rounded-lg hover:shadow-lg transition-all duration-300 hover:scale-105 inline-flex items-center gap-1"
                                        >
                                          <CheckCircle className="w-4 h-4" />
                                          Validar
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>

                        {totalPages > 1 && (
                          <div className="mt-4 flex items-center justify-between">
                            <p className="text-sm text-gray-600">
                              Mostrando {categoryItems.length} de {totalItems} ítems
                            </p>
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => {
                                  if (currentPage > 1) {
                                    setCategoryPages({
                                      ...categoryPages,
                                      [category.name]: currentPage - 1,
                                    })
                                  }
                                }}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1"
                              >
                                <ChevronLeft className="w-4 h-4" />
                                Anterior
                              </button>
                              <span className="text-sm text-gray-600">
                                Página {currentPage} de {totalPages}
                              </span>
                              <button
                                onClick={() => {
                                  if (currentPage < totalPages) {
                                    setCategoryPages({
                                      ...categoryPages,
                                      [category.name]: currentPage + 1,
                                    })
                                  }
                                }}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1"
                              >
                                Siguiente
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })
        )}
      </main>

      {showProviderPanel && selectedProvider && (
        <ProviderRelationsPanel
          providerId={selectedProvider.id}
          providerName={selectedProvider.name}
          onClose={() => {
            setShowProviderPanel(false)
            setSelectedProvider(null)
          }}
        />
      )}
    </div>
  )
}
