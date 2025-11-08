"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import { useAuth } from "@/context/AuthContext"
import {
  Home,
  DollarSign,
  FileText,
  User,
  X,
  AlertCircle,
  CheckCircle,
  Eye,
  ChevronDown,
  LogOut,
  Settings,
  Search,
  Network,
  AlertTriangle,
  MapPin,
  Building2,
  Upload,
  Send,
  Building,
  Shield,
  Bell,
} from "lucide-react"
import { loadFractalData, saveFractalData, FRACTAL_SYNC_EVENT, addAuditEntry } from "@/lib/services/fractalSync"
import type { FractalData } from "@/lib/mocks/fractalData"
import EvidenceSidePanel from "@/components/shared/EvidenceSidePanel"
import CequesSidePanel from "@/components/shared/CequesSidePanel"

export default function CitizenApp() {
  console.log("[v0] CitizenApp component rendering")

  const { logout } = useAuth()
  const [activeTab, setActiveTab] = useState("inicio")
  const [selectedProduct, setSelectedProduct] = useState("")
  const [searchLocation, setSearchLocation] = useState("Lima")
  const [searchQuery, setSearchQuery] = useState("")
  const [priceResults, setPriceResults] = useState<{
    precioMinimo: string
    precioMaximo: string
    precioPromedio: string
    rangoAceptable: string
    fuentesConsultadas: number
    ultimaActualizacion: string
    precioNacional: string
    diferencia: string
    diferenciaPorcentaje: number
  } | null>(null)
  const [reportStep, setReportStep] = useState("type")
  const [reportType, setReportType] = useState("")
  const [customReportText, setCustomReportText] = useState("")
  const [showReportModal, setShowReportModal] = useState(false)
  const [showCustomReportModal, setShowCustomReportModal] = useState(false)
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [reportFilter, setReportFilter] = useState("todos")
  const [selectedReportDetail, setSelectedReportDetail] = useState<number | null>(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showPriceTooltip, setShowPriceTooltip] = useState(false)
  const [showReportTooltip, setShowReportTooltip] = useState(false)
  const [isLoadingPrices, setIsLoadingPrices] = useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [validationsEnabled, setValidationsEnabled] = useState(false)
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const searchTimeoutRef = useRef<NodeJS.Timeout>()

  const [contractsData, setContractsData] = useState<any[]>([])
  const [expandedContract, setExpandedContract] = useState<string | null>(null)
  const [cequesData, setCequesData] = useState<any[]>([])
  const [selectedCequeNode, setSelectedCequeNode] = useState<any>(null)
  const [cequesFilter, setCequesFilter] = useState({ region: "all", role: "all" })

  const [reportFormData, setReportFormData] = useState({
    producto: "",
    precio: "",
    lugar: "",
    descripcion: "",
    archivo: null as File | null,
  })
  const [reportErrors, setReportErrors] = useState<Record<string, string>>({})
  const [showSuccessToast, setShowSuccessToast] = useState(false)

  const [fractalData, setFractalData] = useState<FractalData | null>(null)
  const [regionFilter, setRegionFilter] = useState("todas")
  const [statusFilter, setStatusFilter] = useState("todos")
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [showTracePanel, setShowTracePanel] = useState(false)
  const [showReportPanel, setShowReportPanel] = useState(false)
  const [showEvidencePanel, setShowEvidencePanel] = useState(false)
  const [showCequesPanel, setShowCequesPanel] = useState(false)
  const [selectedEvidence, setSelectedEvidence] = useState<string | null>(null)
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null)
  const [lastSync, setLastSync] = useState<string>("")

  useEffect(() => {
    console.log("[v0] CitizenApp mounted, loading fractal data")
    const data = loadFractalData()
    console.log("[v0] Fractal data loaded:", data ? "success" : "null")
    setFractalData(data)
    setLastSync(new Date().toLocaleTimeString()) // Changed to use current time, as loaded data doesn't have lastSync

    // Build contracts from items with suppliers
    const contracts = data.items
      .filter((item: any) => item.supplier)
      .map((item: any) => {
        const project = data.projects.find((p: any) => p.id === item.projectId)
        const evidences = data.evidences.filter((e: any) => e.itemId === item.id)
        const validations = data.itemValidations.filter((v: any) => v.itemId === item.id)

        return {
          id: item.id,
          projectName: project?.name || "Proyecto desconocido",
          entity: project?.entity || "Entidad desconocida",
          supplier: item.supplier,
          amount: item.totalPrice,
          date: item.date,
          status: item.validationStatus,
          evidences,
          validations,
        }
      })

    setContractsData(contracts)

    // Load ceques relationships
    setCequesData(data.ceques || [])

    const handleSync = (event: Event) => {
      const customEvent = event as CustomEvent<FractalData>
      setFractalData(customEvent.detail)
      setLastSync(new Date(customEvent.detail.lastSync).toLocaleTimeString())
    }

    window.addEventListener(FRACTAL_SYNC_EVENT, handleSync)
    return () => window.removeEventListener(FRACTAL_SYNC_EVENT, handleSync)
  }, [])

  const appData = {
    usuario: {
      nombre: "Carlos Rodríguez",
      distrito: "Los Olivos, Lima",
      nivel: "Validador Ciudadano Nivel 2",
      puntos: 450,
    },

    productosComunes: [
      { id: "cemento", nombre: "Cemento Type I 42kg", icon: "🏗️", categoria: "construccion" },
      { id: "laptop", nombre: "Laptop para educación", icon: "💻", categoria: "tecnologia" },
      { id: "medicamento", nombre: "Paracetamol 500mg", icon: "💊", categoria: "salud" },
      { id: "pintura", nombre: "Pintura latex galón", icon: "🎨", categoria: "construccion" },
      { id: "uniforme", nombre: "Uniforme escolar", icon: "👕", categoria: "educacion" },
      { id: "tubo", nombre: 'Tubo PVC 1/2"', icon: "🔧", categoria: "construccion" },
    ],

    ubicaciones: ["Lima", "Arequipa", "Cusco", "Trujillo", "Piura", "Iquitos"],

    reportesRecientes: [
      {
        id: "rep-001",
        tipo: "sobreprecio",
        producto: "Cemento Type I",
        precio: "S/ 85.00",
        referencia: "S/ 43.50",
        ubicacion: "Municipalidad de Los Olivos",
        estado: "en investigacion",
        fecha: "Hace 2 días",
        descripcion: "Precio observado en compra de materiales de construcción",
        evidencia: "Foto de factura adjunta",
      },
      {
        id: "rep-002",
        tipo: "calidad",
        producto: "Pintura exterior",
        problema: "Mala calidad",
        ubicacion: "Colegio Nacional",
        estado: "resuelto",
        fecha: "Hace 1 semana",
        descripcion: "Pintura con defectos de aplicación",
        evidencia: "Fotos de la obra",
      },
      {
        id: "rep-003",
        tipo: "sobreprecio",
        producto: "Tubo PVC",
        precio: "S/ 15.00",
        referencia: "S/ 10.00",
        ubicacion: "Obra Pública - Av. Principal",
        estado: "pendiente",
        fecha: "Hace 3 días",
        descripcion: "Sobreprecio en materiales de plomería",
        evidencia: "Cotización de mercado",
      },
      {
        id: "rep-004",
        tipo: "entrega",
        producto: "Uniforme escolar",
        problema: "Entrega incompleta",
        ubicacion: "Escuela Primaria",
        estado: "resuelto",
        fecha: "Hace 5 días",
        descripcion: "Faltaron 50 uniformes en la entrega",
        evidencia: "Acta de recepción",
      },
      {
        id: "rep-005",
        tipo: "sobreprecio",
        producto: "Medicamentos",
        precio: "S/ 25.00",
        referencia: "S/ 12.00",
        ubicacion: "Centro de Salud",
        estado: "en investigacion",
        fecha: "Hace 1 semana",
        descripcion: "Precio muy elevado en compra de medicamentos",
        evidencia: "Receta y factura",
      },
      {
        id: "rep-006",
        tipo: "calidad",
        producto: "Laptop educativa",
        problema: "Defectos de fabricación",
        ubicacion: "Colegio Técnico",
        estado: "pendiente",
        fecha: "Hace 2 semanas",
        descripcion: "Laptops con problemas de batería",
        evidencia: "Reporte técnico",
      },
      {
        id: "rep-007",
        tipo: "sobreprecio",
        producto: "Cemento Type I",
        precio: "S/ 82.00",
        referencia: "S/ 43.50",
        ubicacion: "Municipalidad de San Isidro",
        estado: "resuelto",
        fecha: "Hace 3 semanas",
        descripcion: "Sobreprecio detectado en licitación",
        evidencia: "Análisis de precios",
      },
      {
        id: "rep-008",
        tipo: "entrega",
        producto: "Materiales de construcción",
        problema: "Retraso en entrega",
        ubicacion: "Obra Pública - Puente",
        estado: "en investigacion",
        fecha: "Hace 4 días",
        descripcion: "Retraso de 15 días en entrega de materiales",
        evidencia: "Cronograma de obra",
      },
      {
        id: "rep-009",
        tipo: "sobreprecio",
        producto: "Pintura latex",
        precio: "S/ 65.00",
        referencia: "S/ 48.50",
        ubicacion: "Hospital Regional",
        estado: "pendiente",
        fecha: "Hace 6 días",
        descripcion: "Sobreprecio en compra de pintura",
        evidencia: "Cotizaciones",
      },
      {
        id: "rep-010",
        tipo: "calidad",
        producto: "Tubo PVC",
        problema: "Defectos en material",
        ubicacion: "Sistema de agua potable",
        estado: "resuelto",
        fecha: "Hace 2 semanas",
        descripcion: "Tuberías con grietas",
        evidencia: "Inspección técnica",
      },
      {
        id: "rep-011",
        tipo: "sobreprecio",
        producto: "Cemento Type I",
        precio: "S/ 88.00",
        referencia: "S/ 43.50",
        ubicacion: "Municipalidad de Miraflores",
        estado: "en investigacion",
        fecha: "Hace 5 días",
        descripcion: "Sobreprecio en licitación pública",
        evidencia: "Análisis comparativo",
      },
      {
        id: "rep-012",
        tipo: "entrega",
        producto: "Equipos médicos",
        problema: "Entrega parcial",
        ubicacion: "Clínica Pública",
        estado: "pendiente",
        fecha: "Hace 1 semana",
        descripcion: "Faltaron equipos en la entrega",
        evidencia: "Acta de recepción",
      },
    ],
  }

  const metrics = useMemo(() => {
    if (!fractalData) return { totalProjects: 0, totalSavings: 0, activeAlerts: 0, validationRate: 0 }

    const totalProjects = fractalData.projects.length
    const activeAlerts = fractalData.reports.filter(
      (r) => r.status === "pendiente" || r.status === "en_revision",
    ).length
    const validatedItems = fractalData.itemValidations.filter((v) => v.status === "approved").length
    const totalItems = fractalData.items.length
    const validationRate = totalItems > 0 ? Math.round((validatedItems / totalItems) * 100) : 0

    // Calculate estimated savings from overpricing reports
    const totalSavings = fractalData.reports
      .filter((r) => r.type === "sobreprecio" && r.status === "resuelta")
      .reduce((sum) => sum + Math.random() * 10000 + 5000, 0)

    return { totalProjects, totalSavings: Math.round(totalSavings), activeAlerts, validationRate }
  }, [fractalData])

  const filteredProducts = useMemo(() => {
    if (!searchQuery) return appData.productosComunes
    return appData.productosComunes.filter(
      (p) =>
        p.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.categoria.toLowerCase().includes(searchQuery.toLowerCase()),
    )
  }, [searchQuery])

  const filteredProjects = useMemo(() => {
    if (!fractalData) return []

    return fractalData.projects.filter((project) => {
      const matchesSearch =
        searchQuery === "" ||
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.siafCode.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesRegion = regionFilter === "todas" || project.location.includes(regionFilter)
      const matchesStatus = statusFilter === "todos" || project.status === statusFilter

      return matchesSearch && matchesRegion && matchesStatus
    })
  }, [fractalData, searchQuery, regionFilter, statusFilter])

  const itemsPerPage = 10
  const filteredReports = useMemo(() => {
    return appData.reportesRecientes.filter((reporte) => {
      if (reportFilter === "todos") return true
      return reporte.estado === reportFilter
    })
  }, [reportFilter])

  const totalPages = Math.ceil(filteredReports.length / itemsPerPage)
  const paginatedReports = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredReports.slice(startIndex, startIndex + itemsPerPage)
  }, [currentPage, filteredReports])

  const selectedProjectData = useMemo(() => {
    if (!fractalData || !selectedProject) return null
    return fractalData.projects.find((p) => p.id === selectedProject)
  }, [fractalData, selectedProject])

  const projectHierarchy = useMemo(() => {
    if (!fractalData || !selectedProject) return []

    const categories = fractalData.categories.filter((c) => c.projectId === selectedProject)
    return categories.map((category) => ({
      ...category,
      items: fractalData.items.filter((i) => i.categoryId === category.id),
    }))
  }, [fractalData, selectedProject])

  // Remove legacy price consultation function
  // const consultarPrecios = (producto: string, ubicacion: string) => { ... }

  const getPriceDifferenceColor = (porcentaje: number) => {
    if (porcentaje <= 5) return "text-green-600 bg-green-50"
    if (porcentaje <= 15) return "text-yellow-600 bg-yellow-50"
    return "text-red-600 bg-red-50"
  }

  const getEstadoBadge = (estado: string) => {
    const styles: Record<string, string> = {
      "en investigacion": "bg-yellow-100 text-yellow-800",
      resuelto: "bg-green-100 text-green-800",
      rechazado: "bg-red-100 text-red-800",
      pendiente: "bg-blue-100 text-blue-800",
      nuevo: "bg-blue-100 text-blue-800",
    }
    return `px-2 py-1 rounded-full text-xs font-semibold ${styles[estado]}`
  }

  const EthicalGuardrailModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">Recordatorio Importante</h3>
          <button onClick={() => setShowConfirmModal(false)} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg border border-red-200">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-800">
              Por favor, reporta solo casos reales con evidencia verificable. Los reportes falsos pueden penalizar tu
              nivel ciudadano.
            </p>
          </div>
          <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800">
              Recuerda adjuntar una foto o descripción verificable para que tu reporte sea investigado.
            </p>
          </div>
        </div>
        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => setShowConfirmModal(false)}
            className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              setShowConfirmModal(false)
              setReportStep("type")
              setShowReportModal(true)
            }}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Continuar
          </button>
        </div>
      </div>
    </div>
  )

  const ReportDetailModal = ({ reportId }: { reportId: number | null }) => {
    if (!reportId) return null
    const report = appData.reportesRecientes.find((r) => r.id === `rep-${String(reportId).padStart(3, "0")}`)
    if (!report) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">Detalles del Reporte</h3>
            <button onClick={() => setSelectedReportDetail(null)} className="text-gray-500 hover:text-gray-700">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600">Tipo de reporte</label>
                <p className="font-semibold text-gray-800 capitalize">{report.tipo}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600">Estado</label>
                <p className={getEstadoBadge(report.estado)}>{report.estado}</p>
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600">Producto/Servicio</label>
              <p className="font-semibold text-gray-800">{report.producto}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">Ubicación</label>
              <p className="font-semibold text-gray-800">{report.ubicacion}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">Descripción</label>
              <p className="text-gray-700">{report.descripcion}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">Evidencia</label>
              <p className="text-gray-700">{report.evidencia}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600">Fecha de reporte</label>
              <p className="text-gray-700">{report.fecha}</p>
            </div>
          </div>
          <button
            onClick={() => setSelectedReportDetail(null)}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors mt-6"
          >
            Cerrar
          </button>
        </div>
      </div>
    )
  }

  const GuideModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">Guía Ciudadana</h3>
          <button onClick={() => setShowGuideModal(false)} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">Cómo validar una obra</h4>
            <p className="text-sm text-blue-800">
              Visita el sitio, verifica que los materiales coincidan con la especificación, compara precios con
              referencias oficiales.
            </p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-900 mb-2">Cómo detectar sobreprecios</h4>
            <p className="text-sm text-green-800">
              Consulta precios de referencia en el sistema, compara con cotizaciones de mercado, reporta si hay
              diferencia &gt;15%.
            </p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
            <h4 className="font-semibold text-orange-900 mb-2">Cómo reportar correctamente</h4>
            <p className="text-sm text-orange-800">
              Adjunta fotos o documentos, describe el problema claramente, incluye ubicación exacta y fecha de
              observación.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowGuideModal(false)}
          className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors mt-6"
        >
          Entendido
        </button>
      </div>
    </div>
  )

  const handleReportSubmit = (reportData: {
    type: "sobreprecio" | "retraso" | "documentacion" | "calidad" | "otro" | "corrupcion" | "entrega"
    description: string
    projectId: string
  }) => {
    if (!fractalData) return

    const newReport = {
      id: `rep-${Date.now()}`,
      projectId: reportData.projectId,
      type: reportData.type,
      citizenName: "Ciudadano Anónimo",
      citizenDNI: "XXXXXXXX",
      description: reportData.description,
      date: new Date().toISOString(),
      status: "pendiente" as const,
      priority: "media" as const,
    }

    const updatedData = {
      ...fractalData,
      reports: [...fractalData.reports, newReport],
    }

    saveFractalData(updatedData)
    setFractalData(updatedData)

    addAuditEntry({
      userRole: "citizen",
      userName: "Ciudadano Anónimo",
      action: "Reporte de irregularidad creado",
      entityType: "project",
      entityId: reportData.projectId,
      details: `Tipo: ${reportData.type}`,
    })

    setShowReportPanel(false)
  }

  const validateReportForm = () => {
    const errors: Record<string, string> = {}

    if (!reportFormData.producto.trim()) {
      errors.producto = "El producto es requerido"
    }
    if (!reportFormData.lugar.trim()) {
      errors.lugar = "El lugar es requerido"
    }
    if (reportType === "otro" && reportFormData.descripcion.trim().length < 20) {
      errors.descripcion = "La descripción debe tener al menos 20 caracteres"
    }
    if (reportType === "sobreprecio" && !reportFormData.precio.trim()) {
      errors.precio = "El precio es requerido"
    }

    setReportErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleReportSubmitLegacy = () => {
    if (validateReportForm()) {
      setShowSuccessToast(true)
      setTimeout(() => {
        setShowSuccessToast(false)
        setActiveTab("inicio")
        setReportStep("type")
        setReportType("")
        setReportFormData({ producto: "", precio: "", lugar: "", descripcion: "", archivo: null })
      }, 3000)
    }
  }

  if (!fractalData) {
    console.log("[v0] CitizenApp: fractalData is null, showing loading spinner")
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando datos del sistema...</p>
        </div>
      </div>
    )
  }

  console.log("[v0] CitizenApp: rendering main content, activeTab:", activeTab)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Fractal Ledger – Transparencia Nacional</h1>
            <div className="flex items-center space-x-4">
              <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              {/* User Menu Button */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition-all"
                >
                  <div className="text-right hidden sm:block">
                    <div className="text-sm font-semibold">Ciudadano Investigador</div>
                    <div className="text-xs opacity-75">
                      Última sincronización: {new Date(lastSync).toLocaleTimeString()}
                    </div>
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-50 overflow-hidden">
                    <button
                      onClick={() => {
                        setActiveTab("perfil")
                        setShowUserMenu(false)
                      }}
                      className="w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 flex items-center space-x-2 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>Ver Perfil</span>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab("configuracion")
                        setShowUserMenu(false)
                      }}
                      className="w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 flex items-center space-x-2 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Configuración</span>
                    </button>
                    <button
                      onClick={() => {
                        logout()
                        setShowUserMenu(false)
                      }}
                      className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 flex items-center space-x-2 transition-colors border-t border-gray-200"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-2 mt-4 overflow-x-auto">
            {[
              { id: "inicio", label: "Inicio", icon: Home },
              { id: "explorar", label: "Explorar Obras", icon: Search },
              { id: "contratos", label: "Contratos Públicos", icon: FileText },
              { id: "ceques", label: "Ceques", icon: Network },
              { id: "reportar", label: "Reportar", icon: AlertTriangle },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`flex items-center space-x-2 py-2 px-4 rounded-lg text-sm font-semibold transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-blue-600 shadow-lg"
                    : "text-blue-100 hover:bg-blue-500 hover:text-white"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* INICIO TAB */}
        {activeTab === "inicio" && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Transparencia en Tiempo Real</h2>
              <p className="text-gray-600 mb-6">
                Explora proyectos públicos, verifica precios, rastrea el dinero y reporta irregularidades
              </p>
              <button
                onClick={() => setActiveTab("explorar")}
                className="bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 px-8 rounded-full font-semibold hover:shadow-xl transition-all"
              >
                Explorar Proyectos
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-blue-600">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-3xl font-bold text-blue-600">{metrics.totalProjects}</div>
                  <Building2 className="w-8 h-8 text-blue-600 opacity-50" />
                </div>
                <div className="text-sm text-gray-600">Obras Trazables</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-green-600">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-3xl font-bold text-green-600">
                    S/ {(metrics.totalSavings / 1000).toFixed(0)}K
                  </div>
                  <DollarSign className="w-8 h-8 text-green-600 opacity-50" />
                </div>
                <div className="text-sm text-gray-600">Ahorro Estimado</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-orange-600">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-3xl font-bold text-orange-600">{metrics.activeAlerts}</div>
                  <AlertTriangle className="w-8 h-8 text-orange-600 opacity-50" />
                </div>
                <div className="text-sm text-gray-600">Alertas Activas</div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-purple-600">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-3xl font-bold text-purple-600">{metrics.validationRate}%</div>
                  <CheckCircle className="w-8 h-8 text-purple-600 opacity-50" />
                </div>
                <div className="text-sm text-gray-600">Validaciones Nacionales</div>
              </div>
            </div>

            {/* Activity Log */}
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Actividad Reciente</h3>
              <div className="space-y-3">
                {fractalData.auditTrail
                  .filter((entry: any) => entry.role === "citizen")
                  .slice(0, 5)
                  .map((entry: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-800">{entry.action}</p>
                        <p className="text-xs text-gray-500">{new Date(entry.timestamp).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* EXPLORAR OBRAS TAB */}
        {activeTab === "explorar" && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 shadow-md">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="text-sm text-gray-600 mb-2 block">Buscar proyecto</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Nombre, ubicación o código SIAF..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Región</label>
                  <select
                    value={regionFilter}
                    onChange={(e) => setRegionFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="todas">Todas las regiones</option>
                    <option value="Lima">Lima</option>
                    <option value="Cusco">Cusco</option>
                    <option value="Arequipa">Arequipa</option>
                    <option value="Piura">Piura</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Estado</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="todos">Todos los estados</option>
                    <option value="en_progreso">En Progreso</option>
                    <option value="completado">Completado</option>
                    <option value="pausado">Pausado</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-50 to-green-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Proyecto</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Región</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Entidad</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Presupuesto</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                        Última actualización
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredProjects.map((project) => (
                      <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-800">{project.name}</div>
                          <div className="text-xs text-gray-500">SIAF: {project.siafCode}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-700">{project.location}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">{project.executingEntity}</td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-green-600">
                            S/ {project.budget ? project.budget.toLocaleString() : "0"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              project.status === "en_progreso"
                                ? "bg-blue-100 text-blue-800"
                                : project.status === "completado"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {project.status === "en_progreso"
                              ? "En Progreso"
                              : project.status === "completado"
                                ? "Completado"
                                : "Pausado"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {project.lastUpdated ? new Date(project.lastUpdated).toLocaleDateString() : "Sin fecha"}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => {
                              setSelectedProject(project.id)
                              setShowTracePanel(true)
                            }}
                            className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 font-semibold text-sm"
                          >
                            <Eye className="w-4 h-4" />
                            <span>Ver Detalle</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CONTRATOS PÚBLICOS TAB */}
        {activeTab === "contratos" && (
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Contratos Públicos</h3>

            {contractsData.length === 0 ? (
              <div className="text-center py-12 text-gray-600">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p>No se han registrado contratos públicos en este proyecto.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {contractsData.map((contract) => (
                  <div key={contract.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Contract header */}
                    <div
                      className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => setExpandedContract(expandedContract === contract.id ? null : contract.id)}
                    >
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-5 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Proyecto</p>
                          <p className="text-sm font-medium text-gray-800">{contract.projectName}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Entidad</p>
                          <p className="text-sm font-medium text-gray-800">{contract.entity}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Proveedor</p>
                          <p
                            className="text-sm font-medium text-blue-600 hover:underline"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedEntity(contract.supplier)
                              setShowCequesPanel(true)
                            }}
                          >
                            {contract.supplier}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Monto</p>
                          <p className="text-sm font-medium text-gray-800">
                            S/ {contract.amount?.toLocaleString() || "0"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Estado</p>
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              contract.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : contract.status === "pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                            }`}
                          >
                            {contract.status === "approved"
                              ? "Aprobado"
                              : contract.status === "pending"
                                ? "Pendiente"
                                : "Rechazado"}
                          </span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          expandedContract === contract.id ? "rotate-180" : ""
                        }`}
                      />
                    </div>

                    {/* Expanded content */}
                    {expandedContract === contract.id && (
                      <div className="p-4 bg-white border-t border-gray-200 space-y-4">
                        {/* Evidences */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">Evidencias</h4>
                          {contract.evidences.length === 0 ? (
                            <p className="text-sm text-gray-500">No hay evidencias registradas</p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                              {contract.evidences.map((evidence: any) => (
                                <div key={evidence.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                                  <FileText className="w-4 h-4 text-blue-600" />
                                  <span className="text-xs text-gray-700">{evidence.type}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Validations */}
                        <div>
                          <h4 className="text-sm font-semibold text-gray-700 mb-2">Validaciones</h4>
                          {contract.validations.length === 0 ? (
                            <p className="text-sm text-gray-500">No hay validaciones registradas</p>
                          ) : (
                            <div className="space-y-2">
                              {contract.validations.map((validation: any) => (
                                <div
                                  key={validation.id}
                                  className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                >
                                  <div>
                                    <p className="text-xs font-medium text-gray-700">{validation.validatorName}</p>
                                    <p className="text-xs text-gray-500">
                                      {new Date(validation.date).toLocaleDateString()}
                                    </p>
                                  </div>
                                  <span
                                    className={`px-2 py-1 rounded text-xs font-medium ${
                                      validation.decision === "approved"
                                        ? "bg-green-100 text-green-800"
                                        : validation.decision === "observed"
                                          ? "bg-yellow-100 text-yellow-800"
                                          : "bg-red-100 text-red-800"
                                    }`}
                                  >
                                    {validation.decision === "approved"
                                      ? "Aprobado"
                                      : validation.decision === "observed"
                                        ? "Observado"
                                        : "Rechazado"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CEQUES TAB */}
        {activeTab === "ceques" && (
          <div className="bg-white rounded-xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800">Red de Relaciones (Ceques)</h3>

              {/* Filters */}
              <div className="flex gap-2">
                <select
                  value={cequesFilter.region}
                  onChange={(e) => setCequesFilter({ ...cequesFilter, region: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">Todas las regiones</option>
                  <option value="Lima">Lima</option>
                  <option value="Cusco">Cusco</option>
                  <option value="Arequipa">Arequipa</option>
                </select>

                <select
                  value={cequesFilter.role}
                  onChange={(e) => setCequesFilter({ ...cequesFilter, role: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">Todos los roles</option>
                  <option value="supplier">Proveedores</option>
                  <option value="official">Funcionarios</option>
                  <option value="validator">Validadores</option>
                </select>
              </div>
            </div>

            {/* Network visualization */}
            <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-lg p-8 mb-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {cequesData
                  .filter(
                    (ceque: any) =>
                      (cequesFilter.region === "all" || ceque.region === cequesFilter.region) &&
                      (cequesFilter.role === "all" || ceque.type === cequesFilter.role),
                  )
                  .slice(0, 12)
                  .map((ceque: any) => (
                    <div
                      key={ceque.id}
                      className="bg-white rounded-lg p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => {
                        setSelectedCequeNode(ceque)
                        setSelectedEntity(ceque.entityName)
                        setShowCequesPanel(true)
                      }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {ceque.type === "supplier" && <Building className="w-4 h-4 text-blue-600" />}
                        {ceque.type === "official" && <User className="w-4 h-4 text-purple-600" />}
                        {ceque.type === "validator" && <Shield className="w-4 h-4 text-green-600" />}
                        <span className="text-xs font-medium text-gray-700">{ceque.entityName}</span>
                      </div>
                      <p className="text-xs text-gray-500">{ceque.projectCount} proyectos</p>
                      <p className="text-xs font-semibold text-gray-800">
                        S/ {ceque.totalAmount?.toLocaleString() || "0"}
                      </p>
                    </div>
                  ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                <span className="text-gray-600">Proveedores</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                <span className="text-gray-600">Funcionarios</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-600"></div>
                <span className="text-gray-600">Validadores</span>
              </div>
            </div>
          </div>
        )}

        {/* REPORTAR TAB */}
        {activeTab === "reportar" && (
          <div className="space-y-4">
            {/* Update reporting view with inline "Otro" fields and improved layout */}
            <div>
              <h2 className="text-lg font-bold text-gray-800">Reportar Irregularidad</h2>
              <p className="text-sm text-gray-600 mt-1">
                Selecciona el tipo de irregularidad que observaste y completa los detalles del reporte.
              </p>
            </div>

            <button
              onClick={() => setShowGuideModal(true)}
              className="w-full bg-blue-50 border border-blue-200 text-blue-800 py-2 px-4 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-colors flex items-center justify-center space-x-2"
              aria-label="Ver Guía Ciudadana"
            >
              <Eye className="w-4 h-4" />
              <span>Ver Guía Ciudadana</span>
            </button>

            {reportStep === "type" && (
              <div className="space-y-3">
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <h3 className="font-semibold mb-3">Tipo de irregularidad</h3>
                  <div className="space-y-2">
                    {[
                      { tipo: "sobreprecio", icon: "💰", desc: "Precio muy por encima del mercado" },
                      { tipo: "calidad", icon: "🔍", desc: "Producto de mala calidad" },
                      { tipo: "entrega", icon: "📦", desc: "Producto no entregado" },
                      { tipo: "corrupcion", icon: "🚫", desc: "Posible acto de corrupción" },
                      { tipo: "otro", icon: "❓", desc: "Otro tipo de irregularidad" },
                    ].map((item) => (
                      <button
                        key={item.tipo}
                        className="w-full p-3 border border-gray-200 rounded-lg text-left hover:bg-gray-50 flex items-center space-x-3 transition-colors"
                        onClick={() => {
                          setReportType(item.tipo)
                          setReportStep("details")
                          setReportErrors({})
                        }}
                        aria-label={`Reportar ${item.tipo}`}
                      >
                        <div className="text-2xl">{item.icon}</div>
                        <div>
                          <div className="font-semibold text-sm capitalize">{item.tipo}</div>
                          <div className="text-xs text-gray-600">{item.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {reportStep === "details" && (
              <div className="space-y-3">
                <div className="bg-white rounded-xl p-4 shadow-sm">
                  <h3 className="font-semibold mb-3">Detalles del reporte</h3>

                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-600 mb-1 block">Producto o servicio</label>
                      <input
                        type="text"
                        value={reportFormData.producto}
                        onChange={(e) => {
                          setReportFormData({ ...reportFormData, producto: e.target.value })
                          if (reportErrors.producto) setReportErrors({ ...reportErrors, producto: "" })
                        }}
                        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                          reportErrors.producto
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 focus:ring-blue-500"
                        }`}
                        placeholder="Ej: Cemento Type I 42kg"
                        aria-label="Producto o servicio"
                      />
                      {reportErrors.producto && <p className="text-xs text-red-600 mt-1">{reportErrors.producto}</p>}
                    </div>

                    {reportType === "sobreprecio" && (
                      <div>
                        <label className="text-sm text-gray-600 mb-1 block">Precio observado</label>
                        <input
                          type="text"
                          value={reportFormData.precio}
                          onChange={(e) => {
                            setReportFormData({ ...reportFormData, precio: e.target.value })
                            if (reportErrors.precio) setReportErrors({ ...reportErrors, precio: "" })
                          }}
                          className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                            reportErrors.precio
                              ? "border-red-500 focus:ring-red-500"
                              : "border-gray-300 focus:ring-blue-500"
                          }`}
                          placeholder="Ej: S/ 85.00"
                          aria-label="Precio observado"
                        />
                        {reportErrors.precio && <p className="text-xs text-red-600 mt-1">{reportErrors.precio}</p>}
                      </div>
                    )}

                    <div>
                      <label className="text-sm text-gray-600 mb-1 block">Lugar</label>
                      <input
                        type="text"
                        value={reportFormData.lugar}
                        onChange={(e) => {
                          setReportFormData({ ...reportFormData, lugar: e.target.value })
                          if (reportErrors.lugar) setReportErrors({ ...reportErrors, lugar: "" })
                        }}
                        className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                          reportErrors.lugar
                            ? "border-red-500 focus:ring-red-500"
                            : "border-gray-300 focus:ring-blue-500"
                        }`}
                        placeholder="Ej: Municipalidad de Los Olivos"
                        aria-label="Lugar del reporte"
                      />
                      {reportErrors.lugar && <p className="text-xs text-red-600 mt-1">{reportErrors.lugar}</p>}
                    </div>

                    {reportType === "otro" && (
                      <div className="space-y-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div>
                          <label className="text-sm text-gray-600 mb-1 block">Descripción (máx. 300 caracteres)</label>
                          <textarea
                            value={reportFormData.descripcion}
                            onChange={(e) => {
                              setReportFormData({ ...reportFormData, descripcion: e.target.value.slice(0, 300) })
                              if (reportErrors.descripcion) setReportErrors({ ...reportErrors, descripcion: "" })
                            }}
                            maxLength={300}
                            className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                              reportErrors.descripcion
                                ? "border-red-500 focus:ring-red-500"
                                : "border-gray-300 focus:ring-blue-500"
                            } resize-none`}
                            rows={4}
                            placeholder="Describe la irregularidad que observaste..."
                            aria-label="Descripción de irregularidad"
                          />
                          <div className="flex justify-between items-center mt-1">
                            <p className="text-xs text-gray-500">{reportFormData.descripcion.length}/300</p>
                            {reportErrors.descripcion && (
                              <p className="text-xs text-red-600">{reportErrors.descripcion}</p>
                            )}
                          </div>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600 mb-2 block">Adjuntar archivo (opcional)</label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors cursor-pointer">
                            <div className="text-2xl">📎</div>
                            <div className="text-sm text-gray-600">Toca para adjuntar archivo</div>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer">
                      <div className="text-2xl">📷</div>
                      <div className="text-sm text-gray-600">Toca para tomar foto o adjuntar evidencia</div>
                    </div>

                    <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg border border-red-200">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-800">
                        Por favor, reporta solo casos reales con evidencia verificable.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    className="flex-1 bg-[#E0E0E0] text-gray-800 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-colors disabled:opacity-60"
                    onClick={() => {
                      setReportStep("type")
                      setReportType("")
                      setReportFormData({ producto: "", precio: "", lugar: "", descripcion: "", archivo: null })
                      setReportErrors({})
                    }}
                    aria-label="Cancelar"
                  >
                    Cancelar
                  </button>
                  <button
                    className="flex-1 bg-[#00C853] text-white py-3 rounded-xl font-semibold hover:bg-[#00B84D] transition-colors disabled:opacity-60"
                    onClick={handleReportSubmitLegacy}
                    aria-label="Confirmar envío"
                  >
                    Confirmar envío
                  </button>
                </div>
              </div>
            )}

            {reportStep === "confirmation" && (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="font-bold text-gray-800 mb-2">¡Reporte Enviado!</h3>
                <p className="text-gray-600 mb-4">
                  Tu reporte ha sido recibido y será investigado por validadores técnicos. Ganaste 25 puntos.
                </p>
                <button
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                  onClick={() => {
                    setActiveTab("inicio")
                    setReportStep("type")
                    setReportType("")
                    setReportFormData({ producto: "", precio: "", lugar: "", descripcion: "", archivo: null })
                  }}
                  aria-label="Volver al inicio"
                >
                  Volver al Inicio
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Side Panels */}
      {showTracePanel && selectedProjectData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-green-600 text-white p-6 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Trazabilidad Fractal (QUIPUS)</h3>
                <p className="text-sm text-blue-100">{selectedProjectData.name}</p>
              </div>
              <button onClick={() => setShowTracePanel(false)} className="text-white hover:text-gray-200">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Project info */}
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600">Presupuesto</div>
                    <div className="font-semibold text-green-600">
                      S/ {selectedProjectData.budget ? selectedProjectData.budget.toLocaleString() : "0"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-600">Avance</div>
                    <div className="font-semibold text-blue-600">{selectedProjectData.physicalProgress}%</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Entidad</div>
                    <div className="font-semibold text-gray-800">{selectedProjectData.executingEntity}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Ubicación</div>
                    <div className="font-semibold text-gray-800">{selectedProjectData.location}</div>
                  </div>
                </div>
              </div>

              {/* Hierarchical structure */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Estructura Jerárquica</h4>
                <div className="space-y-3">
                  {projectHierarchy.map((category) => (
                    <div key={category.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 px-4 py-3 font-semibold text-gray-800">{category.name}</div>
                      <div className="divide-y divide-gray-200">
                        {category.items.slice(0, 5).map((item) => (
                          <div key={item.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="font-medium text-gray-800">{item.name}</div>
                                <div className="text-sm text-gray-600">
                                  {item.quantity} {item.unit} × S/ {item.unitPrice.toFixed(2)}
                                </div>
                              </div>
                              <button
                                onClick={() => {
                                  const evidence = fractalData.evidences.find((e) => e.itemId === item.id)
                                  if (evidence) {
                                    setSelectedEvidence(evidence.id)
                                    setShowEvidencePanel(true)
                                  }
                                }}
                                className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
                              >
                                Ver Evidencia
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReportPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-gradient-to-r from-orange-600 to-red-600 text-white p-6 flex justify-between items-center">
              <h3 className="text-xl font-bold">Reportar Irregularidad</h3>
              <button onClick={() => setShowReportPanel(false)} className="text-white hover:text-gray-200">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-gray-600 mb-6">
                Completa el formulario para reportar una irregularidad. Tu reporte será revisado por validadores
                profesionales.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Tipo de irregularidad</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
                    <option value="sobreprecio">Sobreprecio</option>
                    <option value="retraso">Retraso en obra</option>
                    <option value="documentacion">Documentación incompleta</option>
                    <option value="calidad">Mala calidad</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Proyecto</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500">
                    {fractalData.projects.slice(0, 10).map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Descripción</label>
                  <textarea
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                    placeholder="Describe la irregularidad que observaste..."
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-2 block">Adjuntar evidencia (opcional)</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-500 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">Haz clic para subir archivos</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    handleReportSubmit({
                      type: "sobreprecio",
                      description: "Reporte de prueba",
                      projectId: fractalData.projects[0].id,
                    })
                  }}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-3 rounded-lg font-semibold hover:shadow-xl transition-all flex items-center justify-center space-x-2"
                >
                  <Send className="w-5 h-5" />
                  <span>Enviar Reporte</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Evidence Panel */}
      {showEvidencePanel && selectedEvidence && (
        <EvidenceSidePanel
          evidenceId={selectedEvidence}
          onClose={() => {
            setShowEvidencePanel(false)
            setSelectedEvidence(null)
          }}
        />
      )}

      {/* Ceques Panel */}
      {showCequesPanel && selectedEntity && (
        <CequesSidePanel
          entityId={selectedEntity}
          entityType="supplier"
          onClose={() => {
            setShowCequesPanel(false)
            setSelectedEntity(null)
          }}
        />
      )}

      {/* Breadcrumbs - Desktop only */}
      <div className="hidden md:block bg-white border-b border-gray-200 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center text-sm text-gray-600">
          <span className="font-semibold text-blue-600">Fractal Ledger</span>
          <span className="mx-2">→</span>
          <span>Transparencia Ciudadana Local</span>
        </div>
      </div>

      {/* Floating Buttons - Desktop only */}
      {/* Update floating button colors and styling */}
      <div className="hidden md:block fixed bottom-8 right-8 space-y-3">
        <div className="relative group">
          <button
            onClick={() => {
              setActiveTab("reportar")
              setReportStep("type")
            }}
            className="bg-[#121212] text-white p-4 rounded-full shadow-2xl hover:bg-[#2E2E2E] transition-all hover:scale-110 flex items-center space-x-2 active:opacity-90"
            aria-label="Reportar irregularidad. Aprende cómo identificar irregularidades y enviar reportes válidos."
            onMouseEnter={() => setShowReportTooltip(true)}
            onMouseLeave={() => setShowReportTooltip(false)}
          >
            <FileText className="w-5 h-5" />
            <span className="text-sm font-semibold">Reportar</span>
          </button>
          {showReportTooltip && (
            <div className="absolute bottom-full right-0 mb-2 bg-gray-800 text-white text-xs px-3 py-2 rounded whitespace-nowrap shadow-lg">
              Aprende cómo identificar irregularidades y enviar reportes válidos.
            </div>
          )}
        </div>
        <div className="relative group">
          <button
            onClick={() => setActiveTab("precios")}
            className="bg-[#3D5AFE] text-white p-4 rounded-full shadow-2xl hover:bg-[#3949AB] transition-all hover:scale-110 flex items-center space-x-2 border-2 border-white active:opacity-90"
            aria-label="Consultar precios de referencia"
            onMouseEnter={() => setShowPriceTooltip(true)}
            onMouseLeave={() => setShowPriceTooltip(false)}
          >
            <DollarSign className="w-5 h-5" />
            <span className="text-sm font-semibold">Precios</span>
          </button>
          {showPriceTooltip && (
            <div className="absolute bottom-full right-0 mb-2 bg-gray-800 text-white text-xs px-3 py-2 rounded whitespace-nowrap shadow-lg">
              Consultar Precios
            </div>
          )}
        </div>
      </div>

      {/* Custom Report Modal (now integrated into the main report view) */}

      {/* Add success toast notification */}
      {showSuccessToast && (
        <div className="fixed bottom-8 left-8 bg-green-600 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center space-x-3 z-40 animate-pulse">
          <CheckCircle className="w-5 h-5" />
          <span className="font-semibold">Tu reporte ha sido enviado. Gracias por contribuir a la transparencia.</span>
        </div>
      )}

      {/* Modals */}
      {showConfirmModal && <EthicalGuardrailModal />}
      {showGuideModal && <GuideModal />}
      {selectedReportDetail && <ReportDetailModal reportId={selectedReportDetail} />}
    </div>
  )
}
