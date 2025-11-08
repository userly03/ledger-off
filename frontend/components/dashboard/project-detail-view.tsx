"use client"

import { useState, useEffect } from "react"
import { mockProjects } from "@/lib/mocks/projects"
import { mockPurchases, type PurchaseItem } from "@/lib/mocks/purchases"
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Upload,
  AlertTriangle,
  CheckCircle,
  Clock,
  Building2,
  Users,
  Truck,
  Wrench,
  X,
  Download,
  Plus,
  Flag,
  TrendingUp,
  Shield,
  Hash,
  Calendar,
  ChevronLeft,
  List,
  XCircle,
  RefreshCw,
} from "lucide-react"
import {
  upsertBlock,
  getValidationBlocksByProject,
  generateBlockHash,
  type ValidationBlock,
} from "@/lib/mocks/validation-blocks"
import SufijosEditor from "@components/SufijosEditor"

import DocumentUploadPanel from "@components/dashboard/document-upload-panel"
import EvidenceSidePanel from "@components/shared/EvidenceSidePanel"

import { motion, AnimatePresence } from "framer-motion"
import TraceabilityPanel from "@components/shared/TraceabilityPanel"

import CorrectionPanel from "@components/shared/CorrectionPanel"


interface ProjectDetailViewProps {
  projectId?: number
  onUpdateProgress?: () => void
  onUploadDocument?: () => void
}

interface ExtendedPurchaseItem extends PurchaseItem {
  recordState?: "active" | "in-review" | "anulated" | "replaced"
  previousRecordId?: string // Reference to previous version if replaced
  anulationReason?: string
  anulationDate?: string
}

// Define type for deliveries based on the new state
interface Delivery {
  id: string
  date: string
  title: string
  description: string
  hash: string
  status: "validado" | "pendiente" | "discrepancia"
  evidenceCount: number
  evidences: Array<{
    id: string
    fileName: string
    fileType: string
    uploadDate: string
    uploadedBy: string
    hash: string
    sufijos: Record<string, string>
  }>
}

// Define type for ValidationHistoryItem
interface ValidationHistoryItem {
  hash: string
  generatedBy: string
  signedBy: string
  timestamp: string
  action: string
  status: "valid" | "divergent" | "pending"
  type?: "avance" | "corrección" | "registro"
  referenceHash?: string
}

const ProjectDetailView = ({ projectId = 1, onUpdateProgress, onUploadDocument }: ProjectDetailViewProps) => {
  const [activeTab, setActiveTab] = useState("compras")
  const [expandedCategories, setExpandedCategories] = useState<string[]>(["Materiales"])
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const [showAddPurchaseForm, setShowAddPurchaseForm] = useState(false)
  const [showAddPersonnelForm, setShowAddPersonnelForm] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [showTraceabilityPanel, setShowTraceabilityPanel] = useState(false)
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null)
  const [selectedSupplierName, setSelectedSupplierName] = useState<string | null>(null)
  const [filterAlert, setFilterAlert] = useState<string>("todos")
  const [flaggedEntities, setFlaggedEntities] = useState<Set<string>>(new Set())

  const [showProgressModal, setShowProgressModal] = useState(false)
  const [showDocumentModal, setShowDocumentModal] = useState(false)

  const [historyPage, setHistoryPage] = useState(1)
  const historyItemsPerPage = 5

  const [showFullChain, setShowFullChain] = useState(false)

  const [evidencePanelOpen, setEvidencePanelOpen] = useState(false)
  const [selectedDelivery, setSelectedDelivery] = useState<any>(null)

  const [categoryFilter, setCategoryFilter] = useState<string>("")
  const [purchaseCategorySelect, setPurchaseCategorySelect] = useState<string>("")
  const [personnelRoleSelect, setPersonnelRoleSelect] = useState<string>("")

  const [purchaseForm, setPurchaseForm] = useState({
    category: "",
    description: "",
    quantity: 0,
    unit: "",
    unitPrice: 0,
    supplier: "",
    supplierRUC: "",
    date: new Date().toISOString().split("T")[0],
    sufijos: {} as Record<string, string>,
  })

  const [personnelForm, setPersonnelForm] = useState({
    workerName: "",
    dni: "",
    role: "",
    daysWorked: 0,
    dailyWage: 0,
    contractReference: "",
    sufijos: {} as Record<string, string>,
  })

  // Changed state type to ExtendedPurchaseItem[]
  const [purchases, setPurchases] = useState<ExtendedPurchaseItem[]>([])

  const [showAnulationModal, setShowAnulationModal] = useState(false)
  const [selectedRecordForAnulation, setSelectedRecordForAnulation] = useState<ExtendedPurchaseItem | null>(null)
  const [anulationReason, setAnulationReason] = useState("")

  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")

  const [deliveries, setDeliveries] = useState<Delivery[]>([
    {
      id: "delivery-1",
      date: "2025-01-15",
      title: "Entrega de Materiales - Fase 1",
      description: "Recepción de 1,000 bolsas de cemento Portland Tipo I y 500 m³ de agregados.",
      hash: "a3f5b2c8d1e4f7a9b3c6d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5",
      status: "validado",
      evidenceCount: 3,
      evidences: [
        {
          id: "ev-1",
          fileName: "Guia_Remision_001.pdf",
          fileType: "pdf",
          uploadDate: "2025-01-15",
          uploadedBy: "Juan Pérez - Almacén",
          hash: "a3f5b2c8d1e4f7a9b3c6d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5",
          sufijos: { categoria: "logistica", prioridad: "alta" },
        },
        {
          id: "ev-2",
          fileName: "Foto_Materiales_001.jpg",
          fileType: "jpg",
          uploadDate: "2025-01-15",
          uploadedBy: "María García - Supervisor",
          hash: "b7e2c5d8f1a4b7c0d3e6f9a2b5c8d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6b9c2",
          sufijos: { tipo: "fotografia", ubicacion: "almacen-central" },
        },
        {
          id: "ev-3",
          fileName: "Certificado_Calidad_Cemento.pdf",
          fileType: "pdf",
          uploadDate: "2025-01-15",
          uploadedBy: "Proveedor - Cementos Lima",
          hash: "c9d4e7f0a3b6c9d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5b8c1d4",
          sufijos: { documento: "certificacion", norma: "NTP-334.009" },
        },
      ],
    },
    {
      id: "delivery-2",
      date: "2025-01-12",
      title: "Avance de Obra - Cimentación",
      description: "Completado el 100% de excavación y 80% de cimentación según cronograma.",
      hash: "b7e2c5d8f1a4b7c0d3e6f9a2b5c8d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6b9c2",
      status: "validado",
      evidenceCount: 5,
      evidences: [
        {
          id: "ev-4",
          fileName: "Informe_Avance_Cimentacion.pdf",
          fileType: "pdf",
          uploadDate: "2025-01-12",
          uploadedBy: "Ing. Carlos Mendoza",
          hash: "d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6b9c2d5e8f1a4b7c0d3e6f9a2b5c8d1e4",
          sufijos: { tipo: "informe-tecnico", fase: "cimentacion" },
        },
        {
          id: "ev-5",
          fileName: "Foto_Excavacion_001.jpg",
          fileType: "jpg",
          uploadDate: "2025-01-12",
          uploadedBy: "Supervisor de Obra",
          hash: "e7f0a3b6c9d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5b8c1d4e7f0",
          sufijos: { tipo: "fotografia", etapa: "excavacion" },
        },
        {
          id: "ev-6",
          fileName: "Foto_Cimentacion_001.jpg",
          fileType: "jpg",
          uploadDate: "2025-01-12",
          uploadedBy: "Supervisor de Obra",
          hash: "f3a6b9c2d5e8f1a4b7c0d3e6f9a2b5c8d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6",
          sufijos: { tipo: "fotografia", etapa: "cimentacion" },
        },
        {
          id: "ev-7",
          fileName: "Ensayo_Resistencia_Concreto.pdf",
          fileType: "pdf",
          uploadDate: "2025-01-12",
          uploadedBy: "Laboratorio Certificado",
          hash: "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2",
          sufijos: { documento: "ensayo", norma: "NTP-339.034" },
        },
        {
          id: "ev-8",
          fileName: "Plano_Replanteo_Cimentacion.pdf",
          fileType: "pdf",
          uploadDate: "2025-01-12",
          uploadedBy: "Ing. Topógrafo",
          hash: "b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3",
          sufijos: { tipo: "plano", especialidad: "topografia" },
        },
      ],
    },
    {
      id: "delivery-3",
      date: "2025-01-08",
      title: "Entrega de Maquinaria",
      description: "Recepción de excavadora CAT 320 y mezcladora de concreto.",
      hash: "c9d4e7f0a3b6c9d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5b8c1d4",
      status: "pendiente",
      evidenceCount: 2,
      evidences: [
        {
          id: "ev-9",
          fileName: "Acta_Entrega_Maquinaria.pdf",
          fileType: "pdf",
          uploadDate: "2025-01-08",
          uploadedBy: "Jefe de Logística",
          hash: "c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4",
          sufijos: { tipo: "acta", categoria: "maquinaria" },
        },
        {
          id: "ev-10",
          fileName: "Foto_Excavadora_CAT320.jpg",
          fileType: "jpg",
          uploadDate: "2025-01-08",
          uploadedBy: "Almacenero",
          hash: "d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5",
          sufijos: { tipo: "fotografia", equipo: "excavadora" },
        },
      ],
    },
  ])

  // State for the correction panel
  const [showCorrectionPanel, setShowCorrectionPanel] = useState(false)
  const [selectedRecordForCorrection, setSelectedRecordForCorrection] = useState<ExtendedPurchaseItem | null>(null)

  const [validationHistory, setValidationHistory] = useState<ValidationHistoryItem[]>([
    {
      hash: "a3f5b2c8d1e4f7a9b3c6d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5",
      generatedBy: "Funcionario Público - Ministerio de Educación",
      signedBy: "Colegio de Ingenieros del Perú, MEF",
      timestamp: "15/01/2025 14:32:18",
      action: "Actualización de avance físico al 65%",
      status: "valid",
      type: "avance",
    },
    {
      hash: "b7e2c5d8f1a4b7c0d3e6f9a2b5c8d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6b9c2",
      generatedBy: "Funcionario Público - Ministerio de Educación",
      signedBy: "Colegio de Ingenieros del Perú",
      timestamp: "12/01/2025 10:15:42",
      action: "Registro de compra - Cemento Portland (1000 bolsas)",
      status: "valid",
      type: "registro",
    },
    {
      hash: "c9d4e7f0a3b6c9d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5b8c1d4",
      generatedBy: "Funcionario Público - Ministerio de Educación",
      signedBy: "Pendiente de validación",
      timestamp: "08/01/2025 16:45:30",
      action: "Registro de entrega de maquinaria",
      status: "divergent",
      type: "registro",
    },
    {
      hash: "d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6b9c2d5e8f1a4b7c0d3e6f9a2b5c8d1e4",
      generatedBy: "Funcionario Público - Ministerio de Educación",
      signedBy: "Colegio de Ingenieros del Perú, MEF",
      timestamp: "05/01/2025 09:20:15",
      action: "Subida de expediente técnico",
      status: "valid",
      type: "registro",
    },
    {
      hash: "e7f0a3b6c9d2e5f8a1b4c7d0e3f6a9b2c5d8e1f4a7b0c3d6e9f2a5b8c1d4e7f0",
      generatedBy: "Funcionario Público - Ministerio de Educación",
      signedBy: "Colegio de Ingenieros del Perú",
      timestamp: "02/01/2025 11:45:30",
      action: "Registro de personal - Ingeniero supervisor",
      status: "valid",
      type: "registro",
    },
    {
      hash: "f3a6b9c2d5e8f1a4b7c0d3e6f9a2b5c8d1e4f7a0b3c6d9e2f5a8b1c4d7e0f3a6",
      generatedBy: "Funcionario Público - Ministerio de Educación",
      signedBy: "MEF",
      timestamp: "28/12/2024 14:10:22",
      action: "Inicio de proyecto - Registro inicial",
      status: "valid",
      type: "registro",
    },
  ])

  const [projectValidationBlocks, setProjectValidationBlocks] = useState<ValidationBlock[]>([])
  const [latestBlockStatus, setLatestBlockStatus] = useState<string | null>(null)

  useEffect(() => {
    const blocks = getValidationBlocksByProject(projectId)
    setProjectValidationBlocks(blocks)

    // Get latest block status
    if (blocks.length > 0) {
      const latest = blocks[blocks.length - 1]
      setLatestBlockStatus(latest.status)
    }
  }, [projectId])

  useEffect(() => {
    const interval = setInterval(() => {
      const blocks = getValidationBlocksByProject(projectId)
      setProjectValidationBlocks(blocks)

      if (blocks.length > 0) {
        const latest = blocks[blocks.length - 1]
        setLatestBlockStatus(latest.status)
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [projectId])

  // This is a duplicate definition of validationHistory and setValidationHistory.
  // The first one defined above will be used.
  // const [validationHistory, setValidationHistory] = useState<ValidationHistoryItem[]>([ ... ]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedPurchases = localStorage.getItem(`purchases_${projectId}`)
      if (storedPurchases) {
        setPurchases(JSON.parse(storedPurchases))
      } else {
        const initialPurchases = (mockPurchases[projectId] || []).map((p) => ({
          ...p,
          recordState: "active" as const,
        }))
        setPurchases(initialPurchases)
      }

      const storedFlags = localStorage.getItem(`flagged_entities_${projectId}`)
      if (storedFlags) {
        setFlaggedEntities(new Set(JSON.parse(storedFlags)))
      }
    }
  }, [projectId])

  useEffect(() => {
    if (typeof window !== "undefined" && purchases.length > 0) {
      localStorage.setItem(`purchases_${projectId}`, JSON.stringify(purchases))
    }
  }, [purchases, projectId])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(`flagged_entities_${projectId}`, JSON.stringify(Array.from(flaggedEntities)))
    }
  }, [flaggedEntities, projectId])

  const projectData = mockProjects.find((p) => p.id === projectId) || mockProjects[0]

  const totalHistoryPages = Math.ceil(validationHistory.length / historyItemsPerPage)
  const paginatedHistory = validationHistory.slice(
    (historyPage - 1) * historyItemsPerPage,
    historyPage * historyItemsPerPage,
  )

  const generateRandomHash = () => {
    const chars = "0123456789abcdef"
    let hash = ""
    // Corrected loop condition: 'i < 64' instead of 'i i < 64'
    for (let i = 0; i < 64; i++) {
      hash += chars[Math.floor(Math.random() * chars.length)]
    }
    return hash
  }

  const handleProgressUpdate = (data: { progress: number; date: string; observation: string }) => {
    console.log("[v0] Progress updated:", data)

    const newHash = generateBlockHash()
    const shortHash = `${newHash.substring(0, 4)}...${newHash.substring(60, 64)}`

    const latestDelivery = deliveries.length > 0 ? deliveries[0] : null
    const referenceHash = latestDelivery ? latestDelivery.hash : undefined

    const newDelivery: Delivery = {
      id: `delivery-${Date.now()}`,
      date: data.date,
      title: `Actualización de avance físico al ${data.progress}%`,
      description: data.observation || `Avance físico actualizado a ${data.progress}% según cronograma del proyecto.`,
      hash: newHash,
      status: "pendiente" as const,
      evidenceCount: 0,
      evidences: [],
    }

    // Append new delivery to the list (will be sorted by date descending in render)
    setDeliveries([newDelivery, ...deliveries])

    const validationBlock = upsertBlock({
      hashOriginal: newHash,
      projectId: projectId.toString(),
      projectName: projectData.nombre,
      entityName: projectData.sector,
      type: "Avance",
      status: "pendiente_revision",
      descripcion: `Actualización de avance físico al ${data.progress}%`,
      emittedBy: "Funcionario Público",
    })

    console.log("[Fractal] Bloque emitido a validadores:", validationBlock)

    setShowProgressModal(false)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleCorrectionSubmit = (data: {
    recordId: string
    motivo: string
    updatedFields: {
      supplier?: string
      supplierRUC?: string
      quantity?: number
      unitPrice?: number
    }
  }) => {
    const originalRecord = purchases.find((p) => p.id === data.recordId)
    if (!originalRecord) return

    // Generate new hash for the correction
    const newHash = generateBlockHash() // Changed from generateRandomHash()

    // Create new validation history entry for the correction
    const newValidationEntry: ValidationHistoryItem = {
      hash: newHash,
      generatedBy: "Funcionario Público - Ministerio de Educación",
      signedBy: "Pendiente de validación",
      timestamp: new Date().toLocaleString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      action: `Corrección de registro: ${originalRecord.description} - Motivo: ${data.motivo}`,
      status: "pending",
      type: "corrección",
      referenceHash: originalRecord.id, // Reference to original record
    }

    setValidationHistory([newValidationEntry, ...validationHistory])

    // Create new corrected record
    const correctedRecord: ExtendedPurchaseItem = {
      ...originalRecord,
      ...data.updatedFields,
      id: `${originalRecord.id}-CORR-${Date.now()}`,
      recordState: "in-review" as const,
      previousRecordId: originalRecord.id,
      date: new Date().toISOString().split("T")[0],
      totalPrice:
        (data.updatedFields.quantity || originalRecord.quantity) *
        (data.updatedFields.unitPrice || originalRecord.unitPrice),
    }

    // Add corrected record to purchases
    setPurchases([correctedRecord, ...purchases])

    setToastMessage("Corrección emitida. Pendiente de validación por los validadores.")
    setShowToast(true)
    setTimeout(() => setShowToast(false), 5000)

    setShowCorrectionPanel(false)
    setSelectedRecordForCorrection(null)
  }

  const handleCorrectRecord = (record: ExtendedPurchaseItem) => {
    setSelectedRecordForCorrection(record)
    setShowCorrectionPanel(true)
  }

  const handleDocumentUpload = (data: { name: string; type: string; file: File }) => {
    console.log("[v0] Document uploaded:", data)
    // TODO: Send to backend API

    setToastMessage("Documento subido exitosamente con hash de integridad generado.")
    setShowToast(true)
    setTimeout(() => setShowToast(false), 5000)

    // Close the panel
    setShowDocumentModal(false)
  }

  const calculateTotal = () => {
    return purchaseForm.quantity * purchaseForm.unitPrice
  }

  const calculatePersonnelTotal = () => {
    return personnelForm.daysWorked * personnelForm.dailyWage
  }

  const handleAnulateRecord = (record: ExtendedPurchaseItem) => {
    setSelectedRecordForAnulation(record)
    setShowAnulationModal(true)
  }

  const confirmAnulation = () => {
    if (!selectedRecordForAnulation || !anulationReason.trim()) return

    const updatedPurchases = purchases.map((p) => {
      if (p.id === selectedRecordForAnulation.id) {
        return {
          ...p,
          recordState: "anulated" as const,
          anulationReason: anulationReason,
          anulationDate: new Date().toISOString().split("T")[0],
        }
      }
      return p
    })

    setPurchases(updatedPurchases)
    setShowAnulationModal(false)
    setSelectedRecordForAnulation(null)
    setAnulationReason("")
  }

  const handleReplaceRecord = (record: ExtendedPurchaseItem) => {
    // Mark original as replaced
    const updatedPurchases = purchases.map((p) => {
      if (p.id === record.id) {
        return {
          ...p,
          recordState: "replaced" as const,
        }
      }
      return p
    })

    // Create new record with reference to previous
    const newRecord: ExtendedPurchaseItem = {
      ...record,
      id: `${record.id}-REV-${Date.now()}`,
      recordState: "in-review" as const,
      previousRecordId: record.id,
      date: new Date().toISOString().split("T")[0],
    }

    setPurchases([...updatedPurchases, newRecord])
  }

  const getRecordStateBadge = (recordState?: string) => {
    if (!recordState || recordState === "active") {
      return (
        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 border border-green-300">
          <CheckCircle className="w-3 h-3" />
          Activo
        </span>
      )
    }
    if (recordState === "in-review") {
      return (
        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 border border-yellow-300">
          <Clock className="w-3 h-3" />
          En Revisión
        </span>
      )
    }
    if (recordState === "anulated") {
      return (
        <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 border border-gray-300">
          <XCircle className="w-3 h-3" />
          Anulado
        </span>
      )
    }
    if (recordState === "replaced") {
      return (
        <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 border border-gray-300">
          <RefreshCw className="w-3 h-3" />
          Reemplazado
        </span>
      )
    }
    return null
  }

  const handleSubmitPurchase = () => {
    const newPurchase: ExtendedPurchaseItem = {
      id: `${purchaseForm.category.substring(0, 3).toUpperCase()}-${Date.now()}`,
      category: purchaseForm.category as any,
      description: purchaseForm.description,
      quantity: purchaseForm.quantity,
      unit: purchaseForm.unit,
      unitPrice: purchaseForm.unitPrice,
      totalPrice: calculateTotal(),
      supplier: purchaseForm.supplier,
      supplierRUC: purchaseForm.supplierRUC,
      date: purchaseForm.date,
      status: "pendiente",
      alert: "verde",
      evidence: [],
      recordState: "in-review",
    }

    setPurchases([...purchases, newPurchase])
    setShowAddPurchaseForm(false)
    setPurchaseForm({
      category: "",
      description: "",
      quantity: 0,
      unit: "",
      unitPrice: 0,
      supplier: "",
      supplierRUC: "",
      date: new Date().toISOString().split("T")[0],
      sufijos: {},
    })
  }

  const handleSubmitPersonnel = () => {
    const newPersonnel: ExtendedPurchaseItem = {
      id: `PER-${Date.now()}`,
      category: "Personal",
      description: `${personnelForm.workerName} - ${personnelForm.role}`,
      quantity: personnelForm.daysWorked,
      unit: "días",
      unitPrice: personnelForm.dailyWage,
      totalPrice: calculatePersonnelTotal(),
      supplier: personnelForm.workerName,
      supplierRUC: personnelForm.dni,
      date: new Date().toISOString().split("T")[0],
      status: "pendiente",
      alert: "verde",
      evidence: [],
      recordState: "in-review",
    }

    setPurchases([...purchases, newPersonnel])
    setShowAddPersonnelForm(false)
    setPersonnelForm({
      workerName: "",
      dni: "",
      role: "",
      daysWorked: 0,
      dailyWage: 0,
      contractReference: "",
      sufijos: {},
    })
  }

  const toggleFlag = (entityId: string) => {
    const newFlags = new Set(flaggedEntities)
    if (newFlags.has(entityId)) {
      newFlags.delete(entityId)
    } else {
      newFlags.add(entityId)
    }
    setFlaggedEntities(newFlags)
  }

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  const toggleItem = (itemId: string) => {
    setExpandedItems((prev) => (prev.includes(itemId) ? prev.filter((i) => i !== itemId) : [...prev, itemId]))
  }

  const handleSupplierClick = (supplierRUC: string, supplierName: string) => {
    setSelectedSupplier(supplierRUC)
    setSelectedSupplierName(supplierName)
    setShowTraceabilityPanel(true)
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Materiales":
        return <Building2 className="w-5 h-5" />
      case "Maquinaria":
        return <Truck className="w-5 h-5" />
      case "Personal":
        return <Users className="w-5 h-5" />
      case "Servicios":
        return <Wrench className="w-5 h-5" />
      default:
        return <FileText className="w-5 h-5" />
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      validado: "bg-green-100 text-green-800 border-green-300",
      pendiente: "bg-yellow-100 text-yellow-800 border-yellow-300",
      observado: "bg-red-100 text-red-800 border-red-300",
    }
    const icons = {
      validado: <CheckCircle className="w-3 h-3" />,
      pendiente: <Clock className="w-3 h-3" />,
      observado: <AlertTriangle className="w-3 h-3" />,
    }
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 ${styles[status as keyof typeof styles]}`}
      >
        {icons[status as keyof typeof icons]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const getAlertBadge = (alert: string, reason?: string) => {
    const styles = {
      verde: "bg-green-100 text-green-800 border-green-300",
      amarillo: "bg-yellow-100 text-yellow-800 border-yellow-300",
      rojo: "bg-red-100 text-red-800 border-red-300",
    }
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-semibold border ${styles[alert as keyof typeof styles]}`}
        title={reason}
      >
        {alert === "verde" ? "✓ Normal" : alert === "amarillo" ? "⚠ Alerta" : "🔴 Crítico"}
      </span>
    )
  }

  // Group purchases by category
  const purchasesByCategory = purchases.reduce(
    (acc, purchase) => {
      if (!acc[purchase.category]) {
        acc[purchase.category] = []
      }
      acc[purchase.category].push(purchase)
      return acc
    },
    {} as Record<string, PurchaseItem[]>,
  )

  // Filter purchases by alert
  const filteredPurchases = filterAlert === "todos" ? purchases : purchases.filter((p) => p.alert === filterAlert)

  // Calculate cuadres (physical vs financial progress)
  const physicalProgress = projectData.avance
  const financialProgress = Math.round(
    (purchases.filter((p) => p.status === "validado").reduce((sum, p) => sum + p.totalPrice, 0) /
      (purchases.reduce((sum, p) => sum + p.totalPrice, 0) || 1)) * // Added || 1 to prevent division by zero
      100,
  )
  const progressDifference = Math.abs(physicalProgress - financialProgress)
  const cuadreStatus = progressDifference <= 5 ? "verde" : progressDifference <= 15 ? "amarillo" : "rojo"

  const totalProjectBudget = purchases.reduce((sum, p) => sum + p.totalPrice, 0)
  const getCategoryTotal = (category: string) => {
    return purchasesByCategory[category]?.reduce((sum, item) => sum + item.totalPrice, 0) || 0
  }
  const getCategoryPercentage = (category: string) => {
    return totalProjectBudget > 0 ? ((getCategoryTotal(category) / totalProjectBudget) * 100).toFixed(1) : "0.0"
  }

  const getDeliveryStatusBadge = (status: "validado" | "pendiente" | "discrepancia") => {
    if (status === "validado") {
      return (
        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded font-semibold flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />✓ Verificado
        </span>
      )
    }
    if (status === "pendiente") {
      return (
        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded font-semibold flex items-center gap-1">
          <Clock className="w-3 h-3" />⏳ Pendiente validación
        </span>
      )
    }
    if (status === "discrepancia") {
      return (
        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded font-semibold flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />🔴 Con Discrepancia
        </span>
      )
    }
    return null
  }

  const sortedDeliveries = [...deliveries].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime()
  })

  return (
    <div className="min-h-screen bg-[#F7F9FC] p-4">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm opacity-90 mb-1">Entidad Ejecutora</div>
            <h2 className="text-2xl font-bold">Ministerio de {projectData.sector}</h2>
            <p className="text-sm opacity-90 mt-1">
              Gobierno Regional de {projectData.ubicacion.split(",")[1]?.trim() || projectData.ubicacion}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm opacity-90">Código SIAF</div>
            <div className="text-xl font-bold">{projectData.codigoSIAF}</div>
          </div>
        </div>
      </div>

      {/* Project Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-4 mb-2">
              <h1 className="text-2xl font-bold text-gray-800">{projectData.nombre}</h1>
              {getAlertBadge(projectData.alerta)}
            </div>
            <p className="text-gray-600 mb-4">{projectData.ubicacion}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-gray-500">Presupuesto</div>
                <div className="font-semibold text-purple-700">{projectData.presupuesto}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Responsable</div>
                <div className="font-semibold">{projectData.responsable}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Avance Físico</div>
                <div className="font-semibold">{projectData.avance}%</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Plazo</div>
                <div className="font-semibold">
                  {projectData.fechaInicio} - {projectData.fechaFin}
                </div>
              </div>
            </div>
          </div>

          <div className="w-48">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Avance del proyecto</span>
              <span>{projectData.avance}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full ${
                  projectData.alerta === "verde"
                    ? "bg-green-500"
                    : projectData.alerta === "amarillo"
                      ? "bg-yellow-500"
                      : "bg-red-500"
                }`}
                style={{ width: `${projectData.avance}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-lg">
            <div className="flex border-b">
              {["compras", "documentos", "entregas", "historial"].map((tab) => (
                <button
                  key={tab}
                  className={`flex-1 py-4 px-6 font-semibold capitalize ${
                    activeTab === tab
                      ? "text-purple-700 border-b-2 border-purple-700"
                      : "text-gray-600 hover:text-purple-600"
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "historial" ? "Historial de Validación" : tab}
                </button>
              ))}
            </div>

            {activeTab === "compras" && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-purple-700">Gestión de Recursos y Compras</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowAddPurchaseForm(!showAddPurchaseForm)
                        setShowAddPersonnelForm(false)
                      }}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      {showAddPurchaseForm ? "Cerrar Formulario" : "Agregar Compra"}
                    </button>
                    <button
                      onClick={() => {
                        setShowAddPersonnelForm(!showAddPersonnelForm)
                        setShowAddPurchaseForm(false)
                      }}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      {showAddPersonnelForm ? "Cerrar Formulario" : "Agregar Personal"}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {showAddPurchaseForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden mb-6"
                    >
                      <div className="p-6 bg-white rounded-xl shadow-md border border-gray-100 max-w-4xl mx-auto">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-purple-700">Registrar Nueva Compra</h4>
                          <button
                            onClick={() => setShowAddPurchaseForm(false)}
                            className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Categoría *</label>
                            <select
                              value={purchaseForm.category || ""}
                              onChange={(e) => setPurchaseForm({ ...purchaseForm, category: e.target.value })}
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            >
                              <option value="">Seleccionar categoría</option>
                              <option value="Materiales">Materiales</option>
                              <option value="Maquinaria">Maquinaria</option>
                              <option value="Servicios">Servicios</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción *</label>
                            <input
                              type="text"
                              value={purchaseForm.description || ""}
                              onChange={(e) => setPurchaseForm({ ...purchaseForm, description: e.target.value })}
                              placeholder="Ej: Cemento Portland Tipo I"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad *</label>
                            <input
                              type="number"
                              value={purchaseForm.quantity || ""}
                              onChange={(e) =>
                                setPurchaseForm({ ...purchaseForm, quantity: Number.parseFloat(e.target.value) || 0 })
                              }
                              placeholder="1000"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Unidad *</label>
                            <input
                              type="text"
                              value={purchaseForm.unit || ""}
                              onChange={(e) => setPurchaseForm({ ...purchaseForm, unit: e.target.value })}
                              placeholder="bolsas, toneladas, etc."
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Precio Unitario (S/) *
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={purchaseForm.unitPrice || ""}
                              onChange={(e) =>
                                setPurchaseForm({ ...purchaseForm, unitPrice: Number.parseFloat(e.target.value) || 0 })
                              }
                              placeholder="28.50"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Total (S/)</label>
                            <input
                              type="text"
                              value={calculateTotal().toLocaleString("es-PE", { minimumFractionDigits: 2 })}
                              disabled
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100 font-semibold text-purple-700"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Proveedor / Entidad *
                            </label>
                            <input
                              type="text"
                              value={purchaseForm.supplier || ""}
                              onChange={(e) => setPurchaseForm({ ...purchaseForm, supplier: e.target.value })}
                              placeholder="Nombre del proveedor"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">RUC *</label>
                            <input
                              type="text"
                              value={purchaseForm.supplierRUC || ""}
                              onChange={(e) => setPurchaseForm({ ...purchaseForm, supplierRUC: e.target.value })}
                              placeholder="20100128056"
                              maxLength={11}
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha *</label>
                            <input
                              type="date"
                              value={purchaseForm.date || ""}
                              onChange={(e) => setPurchaseForm({ ...purchaseForm, date: e.target.value })}
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Etiquetas (Sufijos)</label>
                            <SufijosEditor
                              sufijos={purchaseForm.sufijos}
                              onChange={(newSufijos) => setPurchaseForm({ ...purchaseForm, sufijos: newSufijos })}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subir Documentos</label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-600 transition-colors cursor-pointer">
                              <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                              <p className="text-sm text-gray-600">
                                Arrastra archivos aquí o haz clic para seleccionar
                              </p>
                              <p className="text-xs text-gray-500 mt-1">PDF, JPG, DOC (máx. 10MB)</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                          <button
                            onClick={() => setShowAddPurchaseForm(false)}
                            className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={handleSubmitPurchase}
                            disabled={
                              !purchaseForm.category ||
                              !purchaseForm.description ||
                              !purchaseForm.supplier ||
                              !purchaseForm.supplierRUC
                            }
                            className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-purple-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            Guardar Compra
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showAddPersonnelForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden mb-6"
                    >
                      <div className="p-6 bg-white rounded-xl shadow-md border border-gray-100 max-w-4xl mx-auto">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-[#6B21A8]">Registrar Personal</h4>
                          <button
                            onClick={() => setShowAddPersonnelForm(false)}
                            className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Nombre del Trabajador *
                            </label>
                            <input
                              type="text"
                              value={personnelForm.workerName || ""}
                              onChange={(e) => setPersonnelForm({ ...personnelForm, workerName: e.target.value })}
                              placeholder="Juan Pérez García"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              DNI / Documento de Identidad *
                            </label>
                            <input
                              type="text"
                              value={personnelForm.dni || ""}
                              onChange={(e) => setPersonnelForm({ ...personnelForm, dni: e.target.value })}
                              placeholder="12345678"
                              maxLength={8}
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Rol / Cargo *</label>
                            <select
                              value={personnelForm.role || ""}
                              onChange={(e) => setPersonnelForm({ ...personnelForm, role: e.target.value })}
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                            >
                              <option value="">Seleccionar rol</option>
                              <option value="Obrero">Obrero</option>
                              <option value="Técnico">Técnico</option>
                              <option value="Supervisor">Supervisor</option>
                              <option value="Ingeniero">Ingeniero</option>
                              <option value="Maestro de Obra">Maestro de Obra</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Días Trabajados *</label>
                            <input
                              type="number"
                              value={personnelForm.daysWorked || ""}
                              onChange={(e) =>
                                setPersonnelForm({ ...personnelForm, daysWorked: Number.parseInt(e.target.value) || 0 })
                              }
                              placeholder="30"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Jornal Diario (S/) *</label>
                            <input
                              type="number"
                              step="0.01"
                              value={personnelForm.dailyWage || ""}
                              onChange={(e) =>
                                setPersonnelForm({
                                  ...personnelForm,
                                  dailyWage: Number.parseFloat(e.target.value) || 0,
                                })
                              }
                              placeholder="80.00"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Total a Pagar (S/)</label>
                            <input
                              type="text"
                              value={calculatePersonnelTotal().toLocaleString("es-PE", { minimumFractionDigits: 2 })}
                              disabled
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-100 font-semibold text-[#6B21A8]"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Referencia de Contrato
                            </label>
                            <input
                              type="text"
                              value={personnelForm.contractReference || ""}
                              onChange={(e) =>
                                setPersonnelForm({ ...personnelForm, contractReference: e.target.value })
                              }
                              placeholder="CONT-2024-001"
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#6B21A8]"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Etiquetas (Sufijos)</label>
                            <SufijosEditor
                              sufijos={personnelForm.sufijos}
                              onChange={(newSufijos) => setPersonnelForm({ ...personnelForm, sufijos: newSufijos })}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subir Documentos</label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#6B21A8] transition-colors cursor-pointer">
                              <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                              <p className="text-sm text-gray-600">Contrato, DNI, certificados</p>
                              <p className="text-xs text-gray-500 mt-1">PDF, JPG (máx. 10MB)</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-3 mt-6">
                          <button
                            onClick={() => setShowAddPersonnelForm(false)}
                            className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={handleSubmitPersonnel}
                            disabled={!personnelForm.workerName || !personnelForm.dni || !personnelForm.role}
                            className="flex-1 bg-[#6B21A8] text-white py-2 px-4 rounded-lg font-semibold hover:bg-[#5a1c8a] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            Guardar Personal
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-4 mb-6">
                  <select
                    value={filterAlert || ""}
                    onChange={(e) => setFilterAlert(e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="todos">Todas las alertas</option>
                    <option value="verde">✓ Normal</option>
                    <option value="amarillo">⚠ Alerta</option>
                    <option value="rojo">🔴 Crítico</option>
                  </select>
                </div>

                <div className="space-y-4">
                  {Object.entries(purchasesByCategory).map(([category, items]) => (
                    <div key={category} className="border border-gray-200 rounded-xl overflow-hidden">
                      {/* Level 1: Category */}
                      <button
                        onClick={() => toggleCategory(category)}
                        className="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {expandedCategories.includes(category) ? (
                            <ChevronDown className="w-5 h-5 text-purple-700" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-purple-700" />
                          )}
                          <div className="text-purple-700">{getCategoryIcon(category)}</div>
                          <span className="font-semibold text-purple-900">{category}</span>
                          <span className="text-sm text-purple-600">({items.length} registros)</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-purple-600">{getCategoryPercentage(category)}% del total</span>
                          <span className="text-sm font-semibold text-purple-700">
                            S/ {getCategoryTotal(category).toLocaleString("es-PE")}
                          </span>
                        </div>
                      </button>

                      {/* Level 2: Items */}
                      {expandedCategories.includes(category) && (
                        <div className="bg-white">
                          {items
                            .filter((item) => filterAlert === "todos" || item.alert === filterAlert)
                            .map((item) => {
                              const isFlagged = flaggedEntities.has(item.supplierRUC)
                              const isInactive = item.recordState === "anulated" || item.recordState === "replaced"
                              const isLatestValidated =
                                item.recordState === "active" && item.status === "validado" && !item.previousRecordId
                              return (
                                <div
                                  key={item.id}
                                  className={`border-t border-gray-200 ${
                                    isFlagged ? "border-l-4 border-l-red-500 bg-red-50" : ""
                                  } ${isInactive ? "opacity-60 bg-gray-50" : ""}`}
                                >
                                  <div className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                                    <button
                                      onClick={() => toggleItem(item.id)}
                                      className="flex items-center gap-3 flex-1 text-left"
                                    >
                                      {expandedItems.includes(item.id) ? (
                                        <ChevronDown className="w-4 h-4 text-gray-600" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4 text-gray-600" />
                                      )}
                                      <div className="flex-1">
                                        <div className="font-semibold text-gray-800 flex items-center gap-2">
                                          {item.description}
                                          {isFlagged && (
                                            <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1">
                                              <AlertTriangle className="w-3 h-3" />
                                              Sospechoso
                                            </span>
                                          )}
                                          {item.recordState === "anulated" && item.anulationReason && (
                                            <span className="text-xs text-gray-600 italic">
                                              (Anulado: {item.anulationReason})
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-sm text-gray-600">
                                          {item.quantity.toLocaleString("es-PE")} {item.unit} × S/{" "}
                                          {item.unitPrice.toLocaleString("es-PE")} = S/{" "}
                                          {item.totalPrice.toLocaleString("es-PE")}
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                          <span className="text-sm text-purple-600 font-medium">
                                            {item.supplier} (RUC: {item.supplierRUC})
                                          </span>
                                        </div>
                                      </div>
                                    </button>
                                    <div className="flex items-center gap-2">
                                      {getRecordStateBadge(item.recordState)}

                                      {(!item.recordState || item.recordState === "active") && (
                                        <>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              handleAnulateRecord(item)
                                            }}
                                            className="text-gray-600 hover:text-red-600 text-xs px-2 py-1 rounded hover:bg-red-50 transition-colors flex items-center gap-1"
                                            title="Este registro se marcará como anulado, conservando su historial en el sistema"
                                          >
                                            <XCircle className="w-3 h-3" />
                                            Anular
                                          </button>
                                          {isLatestValidated && (
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation()
                                                handleCorrectRecord(item)
                                              }}
                                              className="text-orange-600 hover:text-orange-800 text-xs px-2 py-1 rounded hover:bg-orange-50 transition-colors flex items-center gap-1"
                                              title="Emitir corrección para este registro validado"
                                            >
                                              <AlertTriangle className="w-3 h-3" />
                                              Corregir
                                            </button>
                                          )}
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation()
                                              handleReplaceRecord(item)
                                            }}
                                            className="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 rounded hover:bg-blue-50 transition-colors flex items-center gap-1"
                                            title="Crear nueva versión de este registro manteniendo referencia al anterior"
                                          >
                                            <RefreshCw className="w-3 h-3" />
                                            Actualizar
                                          </button>
                                        </>
                                      )}

                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          handleSupplierClick(item.supplierRUC, item.supplier)
                                        }}
                                        className="text-purple-600 underline text-sm hover:text-purple-800 font-medium px-2 py-1"
                                        title="Visualiza las conexiones vivas del bloque (Ceques)"
                                      >
                                        Ver Trazabilidad
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          toggleFlag(item.supplierRUC)
                                        }}
                                        className={`p-1 rounded transition-colors ${
                                          isFlagged
                                            ? "bg-red-100 text-red-600"
                                            : "bg-gray-100 text-gray-400 hover:text-red-600"
                                        }`}
                                        title={isFlagged ? "Marcado como sospechoso" : "Marcar como sospechoso"}
                                      >
                                        <Flag className="w-3 h-3" />
                                      </button>
                                      {getAlertBadge(item.alert, item.alertReason)}
                                      {getStatusBadge(item.status)}
                                    </div>
                                  </div>

                                  {/* Level 3: Evidence files */}
                                  {expandedItems.includes(item.id) && (
                                    <div className="bg-gray-50 p-4 ml-8 border-t border-gray-200">
                                      <div className="text-sm font-semibold text-gray-700 mb-3">
                                        📎 Evidencias ({item.evidence.length})
                                      </div>
                                      {item.alertReason && (
                                        <div className="mb-3 p-3 bg-red-50 border-l-4 border-red-500 rounded">
                                          <div className="text-sm font-semibold text-red-800">Alerta:</div>
                                          <div className="text-sm text-red-700">{item.alertReason}</div>
                                        </div>
                                      )}
                                      <div className="space-y-2">
                                        {item.evidence.map((ev) => (
                                          <div
                                            key={ev.id}
                                            className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200"
                                          >
                                            <div className="flex items-center gap-3">
                                              <FileText className="w-4 h-4 text-purple-600" />
                                              <div>
                                                <div className="text-sm font-medium text-gray-800">{ev.name}</div>
                                                <div className="text-xs text-gray-500">
                                                  {ev.type} • {ev.uploadDate} • Hash: {ev.hash}
                                                </div>
                                              </div>
                                            </div>
                                            <button className="text-purple-600 hover:text-purple-700">
                                              <Download className="w-4 h-4" />
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "documentos" && (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-purple-700">Documentos del Proyecto</h3>
                  <button
                    onClick={() => setShowDocumentModal(true)}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors flex items-center gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Subir Documento
                  </button>
                </div>

                {showDocumentModal && (
                  <DocumentUploadPanel
                    projectId={projectId.toString()}
                    onUpload={handleDocumentUpload}
                    onClose={() => setShowDocumentModal(false)}
                  />
                )}

                <p className="text-sm text-gray-600 italic mb-6">
                  Expedientes técnicos, contratos, informes y documentation oficial del proyecto. Cada documento tiene
                  un hash de integridad.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-purple-50 border-b-2 border-purple-700">
                      <tr>
                        <th className="text-left p-3 font-semibold text-gray-700">Nombre</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Tipo</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Fecha</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Estado</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Hash</th>
                        <th className="text-left p-3 font-semibold text-gray-700">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b hover:bg-gray-50">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-purple-600" />
                            <span className="font-medium">Expediente_Tecnico.pdf</span>
                          </div>
                        </td>
                        <td className="p-3">Expediente Técnico</td>
                        <td className="p-3 text-gray-600">15/01/2025</td>
                        <td className="p-3">
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 w-fit">
                            <CheckCircle className="w-3 h-3" />
                            Validado
                          </span>
                        </td>
                        <td className="p-3 font-mono text-xs text-gray-600">a3f5...8d2c</td>
                        <td className="p-3">
                          <button className="text-purple-600 hover:underline text-xs font-semibold flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            Descargar
                          </button>
                        </td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-purple-600" />
                            <span className="font-medium">Contrato_Principal.pdf</span>
                          </div>
                        </td>
                        <td className="p-3">Contrato</td>
                        <td className="p-3 text-gray-600">12/01/2025</td>
                        <td className="p-3">
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 w-fit">
                            <CheckCircle className="w-3 h-3" />
                            Validado
                          </span>
                        </td>
                        <td className="p-3 font-mono text-xs text-gray-600">b7e2...4f1a</td>
                        <td className="p-3">
                          <button className="text-purple-600 hover:underline text-xs font-semibold flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            Descargar
                          </button>
                        </td>
                      </tr>
                      <tr className="border-b hover:bg-gray-50">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-purple-600" />
                            <span className="font-medium">Informe_Avance_Enero.pdf</span>
                          </div>
                        </td>
                        <td className="p-3">Informe</td>
                        <td className="p-3 text-gray-600">08/01/2025</td>
                        <td className="p-3">
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 w-fit">
                            <Clock className="w-3 h-3" />
                            Pendiente
                          </span>
                        </td>
                        <td className="p-3 font-mono text-xs text-gray-600">c9d4...6e8b</td>
                        <td className="p-3">
                          <button className="text-purple-600 hover:underline text-xs font-semibold flex items-center gap-1">
                            <Download className="w-3 h-3" />
                            Descargar
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === "entregas" && (
              <div className="p-6">
                {latestBlockStatus === "validado" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3"
                  >
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-green-900">Bloque validado y registrado en la cadena Fractal</p>
                      <p className="text-sm text-green-700">
                        Este avance ha sido aprobado por los validadores institucionales
                      </p>
                    </div>
                  </motion.div>
                )}

                {latestBlockStatus === "rechazado" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3"
                  >
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-red-900">Bloque rechazado - Requiere corrección</p>
                      <p className="text-sm text-red-700">
                        Los validadores han identificado discrepancias que deben ser corregidas
                      </p>
                    </div>
                  </motion.div>
                )}

                {latestBlockStatus === "observado" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center gap-3"
                  >
                    <AlertTriangle className="w-6 h-6 text-yellow-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-yellow-900">Bloque observado - Requiere aclaración</p>
                      <p className="text-sm text-yellow-700">Los validadores han solicitado información adicional</p>
                    </div>
                  </motion.div>
                )}

                {latestBlockStatus === "pendiente_revision" && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3"
                  >
                    <Clock className="w-6 h-6 text-blue-600 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-blue-900">En revisión por validadores</p>
                      <p className="text-sm text-blue-700">
                        El bloque está siendo evaluado por las instituciones validadoras
                      </p>
                    </div>
                  </motion.div>
                )}

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-purple-700">Entregas y Avances Físicos</h3>
                  <button
                    onClick={() => setShowProgressModal(true)}
                    disabled={latestBlockStatus === "validado" || latestBlockStatus === "pendiente_revision"}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                      latestBlockStatus === "validado" || latestBlockStatus === "pendiente_revision"
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : latestBlockStatus === "rechazado" || latestBlockStatus === "observado"
                          ? "bg-orange-600 text-white hover:bg-orange-700"
                          : "bg-green-600 text-white hover:bg-green-700"
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    {latestBlockStatus === "rechazado" || latestBlockStatus === "observado"
                      ? "Emitir Corrección"
                      : "Actualizar Avance"}
                  </button>
                </div>

                <p className="text-sm text-gray-600 italic mb-6">
                  Registro cronológico de entregas de materiales, avances de obra y verificaciones en campo.
                </p>

                <div className="space-y-4">
                  {sortedDeliveries.map((delivery, index) => {
                    const isLatest = index === 0
                    const borderColor =
                      delivery.status === "validado"
                        ? "border-purple-200"
                        : delivery.status === "pendiente"
                          ? "border-yellow-200"
                          : "border-red-200"
                    const bgColor =
                      delivery.status === "validado"
                        ? "bg-purple-50"
                        : delivery.status === "pendiente"
                          ? "bg-yellow-50"
                          : "bg-red-50"
                    const dotColor =
                      delivery.status === "validado"
                        ? "bg-purple-600"
                        : delivery.status === "pendiente"
                          ? "bg-yellow-500"
                          : "bg-red-600"

                    return (
                      <div key={delivery.id} className="relative pl-8 pb-8 border-l-2 border-purple-200">
                        <div className={`absolute -left-2 top-0 w-4 h-4 ${dotColor} rounded-full`}></div>
                        <div className={`${bgColor} rounded-lg p-4 border ${borderColor}`}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-purple-600" />
                              <span className="font-semibold text-gray-800">{delivery.date}</span>
                              {isLatest && (
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded font-semibold">
                                  Más reciente
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-mono text-gray-500">
                              Hash: {delivery.hash.substring(0, 4)}...{delivery.hash.substring(60, 64)}
                            </span>
                          </div>
                          <h4 className="font-semibold text-gray-800 mb-2">{delivery.title}</h4>
                          <p className="text-sm text-gray-600 mb-3">{delivery.description}</p>
                          <div className="flex items-center gap-2">
                            {getDeliveryStatusBadge(delivery.status)}
                            {delivery.evidenceCount > 0 && (
                              <button
                                onClick={() => {
                                  setSelectedDelivery({
                                    id: delivery.id,
                                    name: delivery.title,
                                    date: delivery.date,
                                    hash: delivery.hash.substring(0, 4) + "..." + delivery.hash.substring(60, 64),
                                    evidences: delivery.evidences,
                                  })
                                  setEvidencePanelOpen(true)
                                }}
                                className="text-xs text-purple-600 hover:underline font-medium flex items-center gap-1"
                              >
                                <FileText className="w-3 h-3" />
                                Ver evidencias ({delivery.evidenceCount})
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {activeTab === "historial" && (
              <div className="p-6">
                <h3 className="text-lg font-semibold text-purple-700 mb-4">Historial de Validación</h3>
                <p className="text-sm text-gray-600 italic mb-6">
                  Registro cronológico de todos los hashes generados, firmantes y estado de integridad del proyecto.
                </p>

                <div className="space-y-3">
                  {paginatedHistory.map((item, idx) => {
                    const isCorrection = item.type === "corrección"
                    const isPending = item.status === "pending"
                    const isDivergent = item.status === "divergent"

                    const iconColor = isCorrection
                      ? "text-orange-600"
                      : isDivergent
                        ? "text-red-600"
                        : isPending
                          ? "text-yellow-600"
                          : "text-purple-600"

                    const borderColor = isCorrection
                      ? "border-orange-200 bg-orange-50"
                      : isDivergent
                        ? "border-red-200 bg-red-50"
                        : isPending
                          ? "border-yellow-200 bg-yellow-50"
                          : "border-gray-200"

                    return (
                      <div
                        key={idx}
                        className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${borderColor}`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Hash className={`w-4 h-4 ${iconColor}`} />
                              <span className="font-mono text-sm font-semibold text-gray-800">{item.hash}</span>
                              {isCorrection && (
                                <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-semibold">
                                  🟠 Corrección
                                </span>
                              )}
                              {item.type === "avance" && (
                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-semibold">
                                  📈 Avance
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-gray-600 mb-2">
                              <span className="font-semibold">Generado por:</span> {item.generatedBy}
                            </div>
                            {item.status === "valid" && (
                              <div className="text-sm text-gray-600 mb-2">
                                <span className="font-semibold">Firmado por:</span> {item.signedBy}
                              </div>
                            )}
                            {item.referenceHash && (
                              <div className="text-xs text-gray-500 mb-2">
                                <span className="font-semibold">Referencia:</span> {item.referenceHash}
                              </div>
                            )}
                            <div className="text-xs text-gray-500">{item.timestamp}</div>
                          </div>
                          <div className="flex items-center gap-2">
                            {item.status === "valid" ? (
                              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Válido
                              </span>
                            ) : item.status === "pending" ? (
                              <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Pendiente
                              </span>
                            ) : (
                              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                Discrepancia
                              </span>
                            )}
                          </div>
                        </div>
                        <div
                          className={`text-xs rounded p-2 ${
                            item.status === "divergent"
                              ? "text-red-700 bg-red-100"
                              : item.status === "pending"
                                ? "text-yellow-700 bg-yellow-100"
                                : "text-gray-500 bg-gray-50"
                          }`}
                        >
                          {item.status === "divergent"
                            ? "Alerta: Hash no coincide con el registro original. Posible modificación no autorizada."
                            : item.status === "pending"
                              ? `Pendiente de validación. Acción: ${item.action}`
                              : `Acción: ${item.action}`}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {totalHistoryPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => setHistoryPage(Math.max(1, historyPage - 1))}
                      disabled={historyPage === 1}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Anterior
                    </button>
                    <div className="flex items-center gap-2">
                      {Array.from({ length: totalHistoryPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setHistoryPage(page)}
                          className={`w-8 h-8 rounded-lg text-sm font-semibold transition-colors ${
                            historyPage === page ? "bg-purple-600 text-white" : "text-gray-600 hover:bg-gray-100"
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setHistoryPage(Math.min(totalHistoryPages, historyPage + 1))}
                      disabled={historyPage === totalHistoryPages}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Siguiente
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="text-center text-sm text-gray-500 mt-4">
                  Mostrando {(historyPage - 1) * historyItemsPerPage + 1} -{" "}
                  {Math.min(historyPage * historyItemsPerPage, validationHistory.length)} de {validationHistory.length}{" "}
                  registros
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Información de Bloque
            </h3>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-gray-500 mb-1">Último Hash de Bloque</div>
                <div className="font-mono text-xs bg-gray-100 p-2 rounded break-all text-gray-800">
                  a3f5b2c8...e9f2a5
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Generado por</div>
                <div className="text-sm font-medium text-gray-800">Funcionario Público</div>
                <div className="text-xs text-gray-600">Ministerio de Educación</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Verificado por</div>
                <div className="space-y-1">
                  {projectData.validadores.map((org, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle className="w-3 h-3 text-green-600" />
                      <span className="text-xs text-gray-700">{org}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Estado de Integridad</span>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Válido
                  </span>
                </div>
                <div className="text-xs text-gray-600 mt-2">
                  Todos los hashes coinciden. No se detectaron modificaciones no autorizadas.
                </div>
              </div>

              <button
                onClick={() => setShowFullChain(true)}
                className="w-full mt-4 bg-purple-50 text-purple-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-100 transition-colors flex items-center justify-center gap-2"
              >
                <List className="w-4 h-4" />
                Ver Cadena Completa
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-4">📊 Cuadres de Avance</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Avance Físico</span>
                  <span className="font-semibold">{physicalProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${physicalProgress}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Avance Financiero</span>
                  <span className="font-semibold">{financialProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: `${financialProgress}%` }}></div>
                </div>
              </div>
              <div
                className={`p-3 rounded-lg border-l-4 ${
                  cuadreStatus === "verde"
                    ? "bg-green-50 border-green-500"
                    : cuadreStatus === "amarillo"
                      ? "bg-yellow-50 border-yellow-500"
                      : "bg-red-50 border-red-500"
                }`}
              >
                <div className="text-sm font-semibold">
                  {cuadreStatus === "verde"
                    ? "✅ Cuadre dentro del rango (±5%)"
                    : cuadreStatus === "amarillo"
                      ? "⚠️ Diferencia moderada (±15%)"
                      : "🔴 Inconsistencia detectada (>15%)"}
                </div>
                <div className="text-xs text-gray-600 mt-1">Diferencia: {progressDifference}%</div>
              </div>
            </div>
          </div>

          {/* Validation panel */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-purple-700 mb-4">Validación W-de-N</h3>
            <div className="space-y-3">
              {projectData.validadores.map((org, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">{org}</span>
                  <CheckCircle className="w-4 h-4 text-green-600" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showTraceabilityPanel && selectedSupplier && selectedSupplierName && (
        <TraceabilityPanel
          supplierRUC={selectedSupplier}
          supplierName={selectedSupplierName}
          projectId={projectId} // Pass projectId to filter data to current project only
          onClose={() => setShowTraceabilityPanel(false)}
        />
      )}

      {evidencePanelOpen && selectedDelivery && (
        <EvidenceSidePanel
          itemId={selectedDelivery.id}
          itemName={selectedDelivery.name}
          evidences={selectedDelivery.evidences}
          onClose={() => setEvidencePanelOpen(false)}
        />
      )}

      {showAnulationModal && selectedRecordForAnulation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Anular Registro</h3>
              <button
                onClick={() => {
                  setShowAnulationModal(false)
                  setSelectedRecordForAnulation(null)
                  setAnulationReason("")
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-500 rounded">
              <p className="text-sm text-blue-800">
                Este registro se marcará como anulado, conservando su historial en el sistema. No se eliminará ningún
                dato, garantizando la trazabilidad completa.
              </p>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-700 mb-2">
                <strong>Registro:</strong> {selectedRecordForAnulation.description}
              </p>
              <p className="text-sm text-gray-700">
                <strong>Proveedor:</strong> {selectedRecordForAnulation.supplier}
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Motivo de anulación *</label>
              <textarea
                value={anulationReason}
                onChange={(e) => setAnulationReason(e.target.value)}
                placeholder="Ej: Error en cantidad registrada, proveedor incorrecto, etc."
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600 min-h-[100px]"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAnulationModal(false)
                  setSelectedRecordForAnulation(null)
                  setAnulationReason("")
                }}
                className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmAnulation}
                disabled={!anulationReason.trim()}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Confirmar Anulación
              </button>
            </div>
          </div>
        </div>
      )}

      {showCorrectionPanel && selectedRecordForCorrection && (
        <CorrectionPanel
          record={{
            id: selectedRecordForCorrection.id,
            description: selectedRecordForCorrection.description,
            supplier: selectedRecordForCorrection.supplier,
            supplierRUC: selectedRecordForCorrection.supplierRUC,
            quantity: selectedRecordForCorrection.quantity,
            unit: selectedRecordForCorrection.unit,
            unitPrice: selectedRecordForCorrection.unitPrice,
            hash: selectedRecordForCorrection.id, // Use ID as hash reference
          }}
          onSubmit={handleCorrectionSubmit}
          onClose={() => {
            setShowCorrectionPanel(false)
            setSelectedRecordForCorrection(null)
          }}
        />
      )}
    </div>
  )
}

export default ProjectDetailView
