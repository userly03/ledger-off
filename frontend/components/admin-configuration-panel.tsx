"use client"

import { useState, useMemo } from "react"
import {
  Shield,
  Search,
  ChevronDown,
  ChevronUp,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Database,
  Lock,
  Activity,
  FileText,
  Users,
  Globe,
  BarChart3,
  UserPlus,
  UserX,
  RotateCcw,
  UserCog,
  XCircle,
  AlertCircle,
  X,
} from "lucide-react"

const AdminConfigurationPanel = () => {
  const [activeSection, setActiveSection] = useState("dashboard")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMacrosector, setSelectedMacrosector] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [filterLevel, setFilterLevel] = useState<string>("all")
  const [filterType, setFilterType] = useState<string>("all")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [expandedSector, setExpandedSector] = useState<string | null>(null)
  const [expandedTrigger, setExpandedTrigger] = useState<string | null>(null)
  const [expandedIntegration, setExpandedIntegration] = useState<string | null>(null)
  const [expandedMacrosectors, setExpandedMacrosectors] = useState<Set<string>>(new Set())
  const [expandedNode, setExpandedNode] = useState<string | null>(null)
  const [filterRegion, setFilterRegion] = useState("all")
  const [filterFiscalYear, setFilterFiscalYear] = useState("2025")
  const [filterNodeStatus, setFilterNodeStatus] = useState("all")
  const [filterSector, setFilterSector] = useState("all")
  const [searchRegion, setSearchRegion] = useState("")
  const [usersPage, setUsersPage] = useState(1)
  const [usersPerPage, setUsersPerPage] = useState(10)
  const [userSearchQuery, setUserSearchQuery] = useState("")
  const [filterRole, setFilterRole] = useState("all") // Declared filterRole
  const [filterUserStatus, setFilterUserStatus] = useState("all") // Renamed to avoid conflict with filterStatus for sectors
  const [auditPage, setAuditPage] = useState(1)
  const [auditPerPage] = useState(50)
  const [auditSearchQuery, setAuditSearchQuery] = useState("")
  const [auditDateRange, setAuditDateRange] = useState("week")
  const [auditEventType, setAuditEventType] = useState("all")
  const [auditModule, setAuditModule] = useState("all")
  const [auditResult, setAuditResult] = useState("all")
  const [backupPage, setBackupPage] = useState(1)
  const [backupPerPage] = useState(20)
  const [backupDateFilter, setBackupDateFilter] = useState("all")
  const [backupTypeFilter, setBackupTypeFilter] = useState("all")
  const [backupStatusFilter, setBackupStatusFilter] = useState("all")
  const [showBackupConfirmation, setShowBackupConfirmation] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)
  const [dashboardPeriod, setDashboardPeriod] = useState("semana") // Declared dashboardPeriod and setDashboardPeriod

  const [alertSearchQuery, setAlertSearchQuery] = useState("")
  const [showAlertHistory, setShowAlertHistory] = useState(false)

  const itemsPerPage = 10

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }

  const macrosectores = {
    infraestructura: {
      nombre: "Infraestructura",
      icon: "🏗️",
      color: "blue",
      sectores: [
        {
          id: "obra_publica",
          nombre: "Obras Públicas",
          descripcion: "Proyectos de infraestructura y construcción",
          nivel: "nacional",
          tipo: "infraestructura",
          estado: "activo",
          min_validadores: 4,
          tolerancia_sobreprecio: 15,
          tolerancia_retraso: 30,
          timeout_validacion: "72h",
        },
        {
          id: "carreteras",
          nombre: "Carreteras y Puentes",
          descripcion: "Infraestructura vial y puentes",
          nivel: "nacional",
          tipo: "transporte",
          estado: "activo",
          min_validadores: 4,
          tolerancia_sobreprecio: 12,
          tolerancia_retraso: 45,
          timeout_validacion: "96h",
        },
        {
          id: "saneamiento",
          nombre: "Agua y Saneamiento",
          descripcion: "Proyectos de agua potable y alcantarillado",
          nivel: "regional",
          tipo: "infraestructura",
          estado: "activo",
          min_validadores: 3,
          tolerancia_sobreprecio: 10,
          tolerancia_retraso: 30,
          timeout_validacion: "72h",
        },
      ],
    },
    servicios_publicos: {
      nombre: "Servicios Públicos",
      icon: "🏥",
      color: "green",
      sectores: [
        {
          id: "salud_publica",
          nombre: "Salud Pública",
          descripcion: "Compras de medicamentos y equipos médicos",
          nivel: "nacional",
          tipo: "salud",
          estado: "activo",
          min_validadores: 4,
          tolerancia_sobreprecio: 10,
          tolerancia_retraso: 15,
          timeout_validacion: "48h",
        },
        {
          id: "hospitales",
          nombre: "Hospitales y Centros de Salud",
          descripcion: "Infraestructura hospitalaria",
          nivel: "regional",
          tipo: "salud",
          estado: "activo",
          min_validadores: 4,
          tolerancia_sobreprecio: 12,
          tolerancia_retraso: 60,
          timeout_validacion: "96h",
        },
      ],
    },
    educacion_cultura: {
      nombre: "Educación y Cultura",
      icon: "📚",
      color: "purple",
      sectores: [
        {
          id: "educacion",
          nombre: "Educación",
          descripcion: "Infraestructura y materiales educativos",
          nivel: "nacional",
          tipo: "educacion",
          estado: "activo",
          min_validadores: 3,
          tolerancia_sobreprecio: 12,
          tolerancia_retraso: 45,
          timeout_validacion: "96h",
        },
        {
          id: "universidades",
          nombre: "Universidades Públicas",
          descripcion: "Infraestructura universitaria",
          nivel: "regional",
          tipo: "educacion",
          estado: "activo",
          min_validadores: 3,
          tolerancia_sobreprecio: 15,
          tolerancia_retraso: 60,
          timeout_validacion: "120h",
        },
      ],
    },
    produccion_mineria: {
      nombre: "Producción y Minería",
      icon: "⛏️",
      color: "yellow",
      sectores: [
        {
          id: "mineria",
          nombre: "Minería Artesanal",
          descripcion: "Formalización minera y regalías",
          nivel: "regional",
          tipo: "mineria",
          estado: "activo",
          min_validadores: 4,
          tolerancia_sobreprecio: 8,
          tolerancia_retraso: 60,
          timeout_validacion: "120h",
        },
        {
          id: "agricultura",
          nombre: "Agricultura",
          descripcion: "Proyectos agrícolas y riego",
          nivel: "local",
          tipo: "agricultura",
          estado: "activo",
          min_validadores: 3,
          tolerancia_sobreprecio: 10,
          tolerancia_retraso: 30,
          timeout_validacion: "72h",
        },
      ],
    },
    medio_ambiente: {
      nombre: "Medio Ambiente",
      icon: "🌳",
      color: "emerald",
      sectores: [
        {
          id: "medio_ambiente",
          nombre: "Medio Ambiente",
          descripcion: "Proyectos ambientales y conservación",
          nivel: "nacional",
          tipo: "ambiente",
          estado: "activo",
          min_validadores: 4,
          tolerancia_sobreprecio: 12,
          tolerancia_retraso: 45,
          timeout_validacion: "96h",
        },
        {
          id: "reforestacion",
          nombre: "Reforestación",
          descripcion: "Proyectos de reforestación",
          nivel: "regional",
          tipo: "ambiente",
          estado: "activo",
          min_validadores: 3,
          tolerancia_sobreprecio: 10,
          tolerancia_retraso: 60,
          timeout_validacion: "120h",
        },
      ],
    },
    energia: {
      nombre: "Energía",
      icon: "⚡",
      color: "orange",
      sectores: [
        {
          id: "energia_electrica",
          nombre: "Energía Eléctrica",
          descripcion: "Proyectos de generación y distribución eléctrica",
          nivel: "nacional",
          tipo: "energia",
          estado: "activo",
          min_validadores: 4,
          tolerancia_sobreprecio: 15,
          tolerancia_retraso: 60,
          timeout_validacion: "120h",
        },
        {
          id: "energia_renovable",
          nombre: "Energía Renovable",
          descripcion: "Proyectos de energía solar y eólica",
          nivel: "regional",
          tipo: "energia",
          estado: "activo",
          min_validadores: 3,
          tolerancia_sobreprecio: 12,
          tolerancia_retraso: 45,
          timeout_validacion: "96h",
        },
      ],
    },
  }

  const alertTriggers = [
    {
      id: "trigger-001",
      nombre: "Sobreprecio >25%",
      nivel: "rojo_critico",
      tipo: "financiero",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-002",
      nombre: "Retraso >60 días",
      nivel: "rojo_normal",
      tipo: "temporal",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-003",
      nombre: "Documentación falsa",
      nivel: "rojo_critico",
      tipo: "legal",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-004",
      nombre: "Sobreprecio 15-25%",
      nivel: "amarillo_alto",
      tipo: "financiero",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-005",
      nombre: "Retraso 30-60 días",
      nivel: "amarillo_alto",
      tipo: "temporal",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-006",
      nombre: "Proveedor en lista negra",
      nivel: "rojo_critico",
      tipo: "legal",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-007",
      nombre: "Mismo proveedor en 5+ proyectos",
      nivel: "amarillo_alto",
      tipo: "patron",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-008",
      nombre: "Cambio de director durante ejecución",
      nivel: "amarillo_bajo",
      tipo: "administrativo",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-009",
      nombre: "Contrato de emergencia sin justificación",
      nivel: "rojo_normal",
      tipo: "legal",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-010",
      nombre: "Adjudicación directa >S/ 100k",
      nivel: "amarillo_alto",
      tipo: "financiero",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-011",
      nombre: "Modificación presupuestal >20%",
      nivel: "amarillo_alto",
      tipo: "financiero",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-012",
      nombre: "Falta de evidencia fotográfica",
      nivel: "amarillo_bajo",
      tipo: "documentacion",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-013",
      nombre: "Validador con conflicto de interés",
      nivel: "rojo_normal",
      tipo: "etico",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-014",
      nombre: "Precio unitario >150% del mercado",
      nivel: "rojo_critico",
      tipo: "financiero",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-015",
      nombre: "Entrega parcial sin justificación",
      nivel: "amarillo_alto",
      tipo: "operativo",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-016",
      nombre: "Falta de certificado de calidad",
      nivel: "amarillo_bajo",
      tipo: "documentacion",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-017",
      nombre: "Proveedor sin RUC activo",
      nivel: "rojo_normal",
      tipo: "legal",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-018",
      nombre: "Proyecto sin validación en 7 días",
      nivel: "amarillo_bajo",
      tipo: "temporal",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-019",
      nombre: "Cambio de especificaciones técnicas",
      nivel: "amarillo_alto",
      tipo: "tecnico",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
    {
      id: "trigger-020",
      nombre: "Falta de firma digital",
      nivel: "amarillo_bajo",
      tipo: "seguridad",
      activo: true,
      creado_por: "admin_sistema",
      ultima_edicion: "2024-01-15",
    },
  ]

  const integraciones = {
    gubernamentales: [
      {
        nombre: "SIAF",
        estado: "conectado",
        tipo: "gubernamental",
        ultima_sincronizacion: "Hoy, 01:30 AM",
        tiempo_respuesta: 120,
        ultimo_error: null,
      },
      {
        nombre: "SEACE",
        estado: "conectado",
        tipo: "gubernamental",
        ultima_sincronizacion: "Hoy, 02:15 AM",
        tiempo_respuesta: 150,
        ultimo_error: null,
      },
      {
        nombre: "SINADA",
        estado: "conectado",
        tipo: "gubernamental",
        ultima_sincronizacion: "Hoy, 03:00 AM",
        tiempo_respuesta: 180,
        ultimo_error: null,
      },
      {
        nombre: "SUNAT API",
        estado: "conectado",
        tipo: "gubernamental",
        ultima_sincronizacion: "Hoy, 00:45 AM",
        tiempo_respuesta: 90,
        ultimo_error: null,
      },
      {
        nombre: "OSCE API",
        estado: "conectado",
        tipo: "gubernamental",
        ultima_sincronizacion: "Hoy, 01:00 AM",
        tiempo_respuesta: 110,
        ultimo_error: null,
      },
      {
        nombre: "RENIEC",
        estado: "conectado",
        tipo: "gubernamental",
        ultima_sincronizacion: "Hoy, 02:30 AM",
        tiempo_respuesta: 200,
        ultimo_error: null,
      },
      {
        nombre: "MEF",
        estado: "conectado",
        tipo: "gubernamental",
        ultima_sincronizacion: "Hoy, 01:45 AM",
        tiempo_respuesta: 130,
        ultimo_error: null,
      },
    ],
    comerciales: [
      {
        nombre: "Mercado Libre",
        estado: "activo",
        tipo: "comercial",
        proposito: "Precios referencia",
        tiempo_respuesta: 250,
        ultimo_error: null,
      },
      {
        nombre: "SUNAT Precios",
        estado: "activo",
        tipo: "comercial",
        proposito: "Precios promedio",
        tiempo_respuesta: 180,
        ultimo_error: null,
      },
      {
        nombre: "INEI Índices",
        estado: "activo",
        tipo: "comercial",
        proposito: "Índices económicos",
        tiempo_respuesta: 200,
        ultimo_error: null,
      },
    ],
    analiticas: [
      {
        nombre: "Google Analytics",
        estado: "activo",
        tipo: "analitica",
        proposito: "Análisis de uso",
        tiempo_respuesta: 100,
        ultimo_error: null,
      },
      {
        nombre: "Sentry",
        estado: "activo",
        tipo: "analitica",
        proposito: "Monitoreo de errores",
        tiempo_respuesta: 80,
        ultimo_error: null,
      },
    ],
  }

  const auditLogs = [
    {
      fecha: "2024-01-20 08:15",
      usuario: "admin_sistema",
      accion: "Modificación reglas obra pública",
      modulo: "reglas",
      ip: "192.168.1.100",
      resultado: "exitoso",
    },
    {
      fecha: "2024-01-20 07:30",
      usuario: "colegio_ingenieros",
      accion: "Actualización validadores",
      modulo: "validadores",
      ip: "201.240.100.45",
      resultado: "exitoso",
    },
    {
      fecha: "2024-01-19 22:45",
      usuario: "sistema",
      accion: "Backup automático completado",
      modulo: "backup",
      ip: "Sistema",
      resultado: "exitoso",
    },
    {
      fecha: "2024-01-19 18:20",
      usuario: "admin_regional",
      accion: "Creación de nuevo sector",
      modulo: "reglas",
      ip: "192.168.1.105",
      resultado: "exitoso",
    },
    {
      fecha: "2024-01-19 15:10",
      usuario: "auditor_nacional",
      accion: "Exportación de auditoría",
      modulo: "auditoria",
      ip: "201.240.100.50",
      resultado: "exitoso",
    },
    {
      fecha: "2024-01-19 12:30",
      usuario: "admin_sistema",
      accion: "Activación de trigger de alerta",
      modulo: "alertas",
      ip: "192.168.1.100",
      resultado: "exitoso",
    },
    {
      fecha: "2024-01-19 10:15",
      usuario: "sistema",
      accion: "Sincronización con SIAF",
      modulo: "integraciones",
      ip: "Sistema",
      resultado: "exitoso",
    },
    {
      fecha: "2024-01-19 09:00",
      usuario: "admin_sistema",
      accion: "Cambio de política de seguridad",
      modulo: "seguridad",
      ip: "192.168.1.100",
      resultado: "exitoso",
    },
  ]

  const backupHistory = [
    {
      fecha: "2024-01-20 02:00",
      tipo: "automatico",
      duracion: "45 min",
      tamano: "2.3 GB",
      ubicacion: "nacional",
      estado: "completado",
    },
    {
      fecha: "2024-01-19 02:00",
      tipo: "automatico",
      duracion: "42 min",
      tamano: "2.2 GB",
      ubicacion: "nacional",
      estado: "completado",
    },
    {
      fecha: "2024-01-18 14:30",
      tipo: "manual",
      duracion: "38 min",
      tamano: "2.1 GB",
      ubicacion: "regional",
      estado: "completado",
    },
    {
      fecha: "2024-01-18 02:00",
      tipo: "automatico",
      duracion: "40 min",
      tamano: "2.0 GB",
      ubicacion: "nacional",
      estado: "completado",
    },
    {
      fecha: "2024-01-17 02:00",
      tipo: "automatico",
      duracion: "43 min",
      tamano: "2.1 GB",
      ubicacion: "nacional",
      estado: "completado",
    },
  ]

  const allUsers = [
    {
      id: 1,
      nombre: "Carlos Mendoza",
      email: "cmendoza@mef.gob.pe",
      rol: "Funcionario MEF",
      institucion: "MEF",
      ultimo_acceso: "10 Abr 2024, 14:30",
      estado: "activo",
    },
    {
      id: 2,
      nombre: "Ana Torres",
      email: "atorres@contraloria.gob.pe",
      rol: "Auditor Nacional",
      institucion: "Contraloría",
      ultimo_acceso: "10 Abr 2024, 12:15",
      estado: "activo",
    },
    {
      id: 3,
      nombre: "Luis Vargas",
      email: "lvargas@produce.gob.pe",
      rol: "Validador Técnico",
      institucion: "PRODUCE",
      ultimo_acceso: "09 Abr 2024, 18:45",
      estado: "activo",
    },
    {
      id: 4,
      nombre: "María Sánchez",
      email: "msanchez@ciudadano.pe",
      rol: "Ciudadano Validador",
      institucion: "Independiente",
      ultimo_acceso: "10 Abr 2024, 09:20",
      estado: "activo",
    },
    {
      id: 5,
      nombre: "Jorge Ramírez",
      email: "jramirez@regionlima.gob.pe",
      rol: "Administrador Regional",
      institucion: "Gobierno Regional Lima",
      ultimo_acceso: "08 Abr 2024, 16:00",
      estado: "suspendido",
    },
    {
      id: 6,
      nombre: "Patricia Flores",
      email: "pflores@minedu.gob.pe",
      rol: "Funcionario MEF",
      institucion: "MINEDU",
      ultimo_acceso: "10 Abr 2024, 11:30",
      estado: "activo",
    },
    {
      id: 7,
      nombre: "Roberto Castro",
      email: "rcastro@minsa.gob.pe",
      rol: "Validador Técnico",
      institucion: "MINSA",
      ultimo_acceso: "09 Abr 2024, 15:20",
      estado: "activo",
    },
    {
      id: 8,
      nombre: "Elena Gutiérrez",
      email: "egutierrez@ciudadano.pe",
      rol: "Ciudadano Validador",
      institucion: "Independiente",
      ultimo_acceso: "10 Abr 2024, 08:45",
      estado: "activo",
    },
    {
      id: 9,
      nombre: "Fernando López",
      email: "flopez@contraloria.gob.pe",
      rol: "Auditor Nacional",
      institucion: "Contraloría",
      ultimo_acceso: "10 Abr 2024, 13:10",
      estado: "activo",
    },
    {
      id: 10,
      nombre: "Carmen Díaz",
      email: "cdiaz@regioncusco.gob.pe",
      rol: "Administrador Regional",
      institucion: "Gobierno Regional Cusco",
      ultimo_acceso: "09 Abr 2024, 17:30",
      estado: "activo",
    },
    {
      id: 11,
      nombre: "Miguel Ángel Pérez",
      email: "mperez@mtc.gob.pe",
      rol: "Validador Técnico",
      institucion: "MTC",
      ultimo_acceso: "10 Abr 2024, 10:15",
      estado: "activo",
    },
    {
      id: 12,
      nombre: "Sofía Morales",
      email: "smorales@ciudadano.pe",
      rol: "Ciudadano Validador",
      institucion: "Independiente",
      ultimo_acceso: "09 Abr 2024, 19:00",
      estado: "inactivo",
    },
  ]

  const filteredUsers = useMemo(() => {
    return allUsers.filter((user) => {
      const matchesSearch =
        userSearchQuery === "" ||
        user.nombre.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
        user.institucion.toLowerCase().includes(userSearchQuery.toLowerCase())
      const matchesRole = filterRole === "all" || user.rol === filterRole
      const matchesStatus = filterUserStatus === "all" || user.estado === filterUserStatus // Using renamed filterUserStatus
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [allUsers, userSearchQuery, filterRole, filterUserStatus])

  const totalUsers = filteredUsers.length
  const totalUsersPages = Math.ceil(totalUsers / usersPerPage)
  const paginatedUsers = filteredUsers.slice((usersPage - 1) * usersPerPage, usersPage * usersPerPage)

  const allAuditLogs = Array.from({ length: 120 }, (_, i) => ({
    fecha: `10 Abr 2024, ${String(23 - Math.floor(i / 5)).padStart(2, "0")}:${String((i * 12) % 60).padStart(2, "0")}`,
    usuario: ["admin@fractal.gob.pe", "cmendoza@mef.gob.pe", "atorres@contraloria.gob.pe"][i % 3],
    accion: ["Modificó regla de sector", "Creó usuario", "Exportó auditoría", "Cambió configuración"][i % 4],
    modulo: ["Reglas", "Usuarios", "Auditoría", "Seguridad"][i % 4],
    ip: `192.168.${Math.floor(i / 10)}.${i % 256}`,
    resultado: i % 10 === 0 ? "Error" : "Exitoso",
    tipo: ["Configuración", "Acceso", "Modificación", "Exportación"][i % 4],
  }))

  const filteredAuditLogs = useMemo(() => {
    return allAuditLogs.filter((log) => {
      const matchesSearch =
        auditSearchQuery === "" ||
        log.usuario.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
        log.modulo.toLowerCase().includes(auditSearchQuery.toLowerCase())
      const matchesEventType = auditEventType === "all" || log.tipo === auditEventType
      const matchesModule = auditModule === "all" || log.modulo === auditModule
      const matchesResult = auditResult === "all" || log.resultado === auditResult
      return matchesSearch && matchesEventType && matchesModule && matchesResult
    })
  }, [allAuditLogs, auditSearchQuery, auditEventType, auditModule, auditResult])

  const totalAuditLogs = filteredAuditLogs.length
  const totalAuditPages = Math.ceil(totalAuditLogs / auditPerPage)
  const paginatedAuditLogs = filteredAuditLogs.slice((auditPage - 1) * auditPerPage, auditPage * auditPerPage)

  const allBackupHistory = Array.from({ length: 35 }, (_, i) => ({
    fecha: `${10 - Math.floor(i / 3)} Abr 2024, 02:${String((i * 15) % 60).padStart(2, "0")} AM`,
    tipo: i % 3 === 0 ? "manual" : "automatico",
    duracion: `${15 + (i % 10)} min`,
    tamano: `${3.2 + (i % 5) * 0.3} GB`,
    ubicacion: ["Nodo Nacional", "Nodo Regional Arequipa", "Nodo Regional Cusco"][i % 3],
    estado: i % 15 === 0 ? "Error" : "Completado",
  }))

  const filteredBackupHistory = useMemo(() => {
    return allBackupHistory.filter((backup) => {
      const matchesType = backupTypeFilter === "all" || backup.tipo === backupTypeFilter
      const matchesStatus = backupStatusFilter === "all" || backup.estado === backupStatusFilter
      return matchesType && matchesStatus
    })
  }, [allBackupHistory, backupTypeFilter, backupStatusFilter])

  const totalBackups = filteredBackupHistory.length
  const totalBackupPages = Math.ceil(totalBackups / backupPerPage)
  const paginatedBackupHistory = filteredBackupHistory.slice(
    (backupPage - 1) * backupPerPage,
    backupPage * backupPerPage,
  )

  const handleGenerateBackup = () => {
    setShowBackupConfirmation(false)
    showToast("Backup inmediato iniciado. Se notificará al completar.", "success")
  }

  const regionalNodes = [
    {
      id: "node-001",
      region: "Lima",
      estado: "normal",
      latencia: 45,
      ultima_sincronizacion: "Hoy, 02:00 AM",
      proyectos_activos: 1247,
      capacidad: 85,
      inversion_anual: 2450000000,
      ejecucion_presupuestal: 87,
      reintegros: 125000000,
      sector_principal: "Infraestructura",
    },
    {
      id: "node-002",
      region: "Arequipa",
      estado: "normal",
      latencia: 52,
      ultima_sincronizacion: "Hoy, 02:15 AM",
      proyectos_activos: 456,
      capacidad: 62,
      inversion_anual: 890000000,
      ejecucion_presupuestal: 92,
      reintegros: 45000000,
      sector_principal: "Educación",
    },
    {
      id: "node-003",
      region: "Cusco",
      estado: "lento",
      latencia: 120,
      ultima_sincronizacion: "Hoy, 01:45 AM",
      proyectos_activos: 389,
      capacidad: 78,
      inversion_anual: 720000000,
      ejecucion_presupuestal: 78,
      reintegros: 62000000,
      sector_principal: "Salud",
    },
    {
      id: "node-004",
      region: "La Libertad",
      estado: "normal",
      latencia: 58,
      ultima_sincronizacion: "Hoy, 02:30 AM",
      proyectos_activos: 512,
      capacidad: 70,
      inversion_anual: 1050000000,
      ejecucion_presupuestal: 85,
      reintegros: 78000000,
      sector_principal: "Infraestructura",
    },
    {
      id: "node-005",
      region: "Piura",
      estado: "normal",
      latencia: 65,
      ultima_sincronizacion: "Hoy, 02:10 AM",
      proyectos_activos: 298,
      capacidad: 55,
      inversion_anual: 650000000,
      ejecucion_presupuestal: 90,
      reintegros: 32000000,
      sector_principal: "Agricultura",
    },
    {
      id: "node-006",
      region: "Loreto",
      estado: "desconectado",
      latencia: 0,
      ultima_sincronizacion: "Ayer, 10:30 PM",
      proyectos_activos: 156,
      capacidad: 0,
      inversion_anual: 420000000,
      ejecucion_presupuestal: 65,
      reintegros: 18000000,
      sector_principal: "Medio Ambiente",
    },
    {
      id: "node-007",
      region: "Puno",
      estado: "normal",
      latencia: 72,
      ultima_sincronizacion: "Hoy, 02:05 AM",
      proyectos_activos: 234,
      capacidad: 48,
      inversion_anual: 480000000,
      ejecucion_presupuestal: 82,
      reintegros: 28000000,
      sector_principal: "Educación",
    },
  ]

  const dashboardKPIs = {
    obras_auditadas: 87,
    ahorro_nacional: 15240000000,
    alertas_activas: { criticas: 12, altas: 45, medias: 89, bajas: 156 },
    tiempo_validacion: 48,
    usuarios_activos: { ciudadanos: 45230, validadores: 3847, funcionarios: 1245, admins: 125 },
  }

  const allSectores = useMemo(() => {
    const sectores: any[] = []
    Object.entries(macrosectores).forEach(([key, macrosector]) => {
      macrosector.sectores.forEach((sector: any) => {
        sectores.push({ ...sector, macrosector: key, macrosectorNombre: macrosector.nombre })
      })
    })
    return sectores
  }, [])

  const filteredSectores = useMemo(() => {
    let filtered = allSectores

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (sector) =>
          sector.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
          sector.descripcion.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Level filter
    if (filterLevel !== "all") {
      filtered = filtered.filter((sector) => sector.nivel === filterLevel)
    }

    // Type filter
    if (filterType !== "all") {
      filtered = filtered.filter((sector) => sector.tipo === filterType)
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter((sector) => sector.estado === filterStatus)
    }

    // Macrosector filter
    if (selectedMacrosector) {
      filtered = filtered.filter((sector) => sector.macrosector === selectedMacrosector)
    }

    return filtered
  }, [allSectores, searchQuery, filterLevel, filterType, filterStatus, selectedMacrosector])

  const totalPages = Math.ceil(filteredSectores.length / itemsPerPage)
  const paginatedSectores = filteredSectores.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const toggleMacrosector = (key: string) => {
    const newExpanded = new Set(expandedMacrosectors)
    if (newExpanded.has(key)) {
      newExpanded.delete(key)
    } else {
      newExpanded.add(key)
    }
    setExpandedMacrosectors(newExpanded)
  }

  const toggleSectorDetails = (sectorId: string) => {
    setExpandedSector(expandedSector === sectorId ? null : sectorId)
  }

  const toggleTriggerDetails = (triggerId: string) => {
    setExpandedTrigger(expandedTrigger === triggerId ? null : triggerId)
  }

  const toggleIntegrationDetails = (integrationName: string) => {
    setExpandedIntegration(expandedIntegration === integrationName ? null : integrationName)
  }

  const toggleNodeDetails = (nodeId: string) => {
    setExpandedNode(expandedNode === nodeId ? null : nodeId)
  }

  // Renamed filterRole to filterUserRole to avoid conflict
  const filteredUsersByRole = useMemo(() => {
    if (filterRole === "all") return allUsers
    return allUsers.filter((user) => user.rol === filterRole)
  }, [filterRole])

  const filteredNodes = useMemo(() => {
    let filtered = regionalNodes

    // Filter by region search
    if (searchRegion) {
      filtered = filtered.filter((node) => node.region.toLowerCase().includes(searchRegion.toLowerCase()))
    }

    // Filter by node status
    if (filterNodeStatus !== "all") {
      filtered = filtered.filter((node) => node.estado === filterNodeStatus)
    }

    // Filter by sector
    if (filterSector !== "all") {
      filtered = filtered.filter((node) => node.sector_principal === filterSector)
    }

    return filtered
  }, [searchRegion, filterNodeStatus, filterSector])

  const totalInvestment = regionalNodes.reduce((sum, node) => sum + node.inversion_anual, 0)
  const averageExecution = Math.round(
    regionalNodes.reduce((sum, node) => sum + node.ejecucion_presupuestal, 0) / regionalNodes.length,
  )

  const paginatedBackups = useMemo(() => {
    return filteredBackupHistory.slice((backupPage - 1) * backupPerPage, backupPage * backupPerPage)
  }, [filteredBackupHistory, backupPage, backupPerPage])

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-4">
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3 animate-in slide-in-from-top ${
            toast.type === "success"
              ? "bg-green-600 text-white"
              : toast.type === "error"
                ? "bg-red-600 text-white"
                : "bg-blue-600 text-white"
          }`}
        >
          {toast.type === "success" && <CheckCircle className="w-5 h-5" />}
          {toast.type === "error" && <XCircle className="w-5 h-5" />}
          {toast.type === "info" && <AlertCircle className="w-5 h-5" />}
          <span className="font-semibold">{toast.message}</span>
        </div>
      )}

      {showBackupConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <Database className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Confirmar Backup Inmediato</h3>
                <p className="text-sm text-gray-600">Esta acción generará un backup completo del sistema</p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                <strong>Nota:</strong> El backup puede tardar entre 15-30 minutos dependiendo del volumen de datos. El
                sistema permanecerá operativo durante el proceso.
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowBackupConfirmation(false)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold"
              >
                Cancelar
              </button>
              <button
                onClick={handleGenerateBackup}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold"
              >
                Confirmar backup
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-red-600 text-white px-6 py-3 rounded-xl shadow-lg mb-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <Shield className="w-5 h-5 animate-pulse" />
          <span className="font-semibold">Sesión administrativa verificada por identidad digital Fractal</span>
        </div>
        <div className="text-sm">Admin: Sistema Nacional</div>
      </div>

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Panel de Administración Nacional Fractal</h1>
                <p className="text-gray-600">Configuración del Sistema Nacional de Transparencia</p>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm text-gray-600">Sistema</div>
            <div className="font-semibold">Fractal Ledger v2.1.4</div>
            <div className="text-xs text-green-600">Producción</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Configuración</h3>
            <nav className="space-y-2">
              {[
                { id: "dashboard", label: "Dashboard Ejecutivo", icon: BarChart3 },
                { id: "reglas", label: "Reglas por Sector", icon: FileText },
                { id: "alertas", label: "Sistema de Alertas", icon: AlertTriangle },
                { id: "integraciones", label: "Integraciones", icon: RefreshCw },
                { id: "usuarios", label: "Usuarios y Roles", icon: Users },
                { id: "nodos", label: "Nodos Regionales", icon: Globe },
                { id: "auditoria", label: "Auditoría", icon: Activity },
                { id: "seguridad", label: "Seguridad", icon: Lock },
                { id: "backup", label: "Backup", icon: Database },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    className={`w-full text-left p-3 rounded-lg transition-colors flex items-center space-x-3 ${
                      activeSection === item.id
                        ? "bg-red-100 text-red-700 font-semibold"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    onClick={() => setActiveSection(item.id)}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Estado del Sistema */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Estado del Sistema</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Último backup</span>
                <span className="text-sm font-semibold">Hoy, 02:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Próxima actualización</span>
                <span className="text-sm font-semibold">15 Abr 2024</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Usuarios activos</span>
                <span className="text-sm font-semibold">156</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          {activeSection === "dashboard" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Dashboard Ejecutivo Nacional</h3>
                {/* Global filters for dashboard */}
                <div className="flex space-x-2">
                  <select
                    value={dashboardPeriod}
                    onChange={(e) => setDashboardPeriod(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="semana">Última semana</option>
                    <option value="mes">Último mes</option>
                    <option value="trimestre">Último trimestre</option>
                    <option value="año">Último año</option>
                  </select>
                  <select className="p-2 border border-gray-300 rounded-lg text-sm">
                    <option value="">Todos los sectores</option>
                    <option value="infraestructura">Infraestructura</option>
                    <option value="educacion">Educación</option>
                    <option value="salud">Salud</option>
                    <option value="energia">Energía</option>
                  </select>
                  <select className="p-2 border border-gray-300 rounded-lg text-sm">
                    <option value="">Todas las regiones</option>
                    <option value="lima">Lima</option>
                    <option value="cusco">Cusco</option>
                    <option value="arequipa">Arequipa</option>
                  </select>
                  <button
                    onClick={() => {
                      // Generate PDF export
                      const toast = document.createElement("div")
                      toast.className =
                        "fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50"
                      toast.textContent = "Generando reporte PDF con logo, métricas y fecha..."
                      document.body.appendChild(toast)
                      setTimeout(() => toast.remove(), 3000)
                    }}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar Dashboard</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                  <div className="text-sm text-blue-600 mb-2">Obras Auditadas</div>
                  <div className="text-3xl font-bold text-blue-700">{dashboardKPIs.obras_auditadas}%</div>
                  <div className="text-xs text-blue-600 mt-2">15,682 proyectos validados</div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                  <div className="text-sm text-green-600 mb-2">Ahorro Nacional</div>
                  <div className="text-3xl font-bold text-green-700">
                    S/ {(dashboardKPIs.ahorro_nacional / 1000000000).toFixed(1)}B
                  </div>
                  <div className="text-xs text-green-600 mt-2">Detectado por el sistema</div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border border-red-200">
                  <div className="text-sm text-red-600 mb-2">Alertas Activas</div>
                  <div className="text-3xl font-bold text-red-700">
                    {dashboardKPIs.alertas_activas.criticas + dashboardKPIs.alertas_activas.altas}
                  </div>
                  <div className="text-xs text-red-600 mt-2">
                    {dashboardKPIs.alertas_activas.criticas} críticas, {dashboardKPIs.alertas_activas.altas} altas
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200">
                  <div className="text-sm text-purple-600 mb-2">Tiempo Promedio Validación</div>
                  <div className="text-3xl font-bold text-purple-700">{dashboardKPIs.tiempo_validacion}h</div>
                  <div className="text-xs text-purple-600 mt-2">Reducción del 87%</div>
                </div>
              </div>

              {/* Optional KPIs: Regional Transparency Index and Validated Financial Execution */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-6 rounded-xl border border-cyan-200">
                  <div className="text-sm text-cyan-600 mb-2">Índice de Transparencia Regional</div>
                  <div className="text-3xl font-bold text-cyan-700">8.4/10</div>
                  <div className="text-xs text-cyan-600 mt-2">Promedio nacional ponderado</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 rounded-xl border border-emerald-200">
                  <div className="text-sm text-emerald-600 mb-2">Ejecución Financiera Validada</div>
                  <div className="text-3xl font-bold text-emerald-700">S/ 42.8B</div>
                  <div className="text-xs text-emerald-600 mt-2">De S/ 50.2B presupuestados (85%)</div>
                </div>
              </div>

              {/* Mapa Fractal de transparencia */}
              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-4">Mapa Fractal de Transparencia Nacional</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Visualización del estado de transparencia por región. Verde: operativo normal, Amarillo: requiere
                  atención, Rojo: situación crítica.
                </p>
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {regionalNodes.map((node) => (
                      <div
                        key={node.id}
                        className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg group relative ${
                          node.estado === "normal"
                            ? "bg-green-50 border-green-500 hover:border-green-600"
                            : node.estado === "lento"
                              ? "bg-yellow-50 border-yellow-500 hover:border-yellow-600"
                              : "bg-red-50 border-red-500 hover:border-red-600"
                        }`}
                        title={`${node.region}: ${node.proyectos_activos} proyectos activos, Inversión: S/ ${node.inversion_anual.toLocaleString()}, Ejecución: ${node.ejecucion_presupuestal}%`}
                      >
                        <div className="font-semibold text-sm">{node.region}</div>
                        <div className="text-xs text-gray-600 mt-1">{node.proyectos_activos} proyectos</div>
                        <div className="text-xs text-gray-600">Ejecución: {node.ejecucion_presupuestal}%</div>

                        {/* Tooltip on hover */}
                        <div className="absolute hidden group-hover:block bg-gray-900 text-white text-xs rounded-lg p-3 -top-24 left-1/2 transform -translate-x-1/2 w-48 z-10 shadow-xl">
                          <div className="font-semibold mb-2">{node.region}</div>
                          <div>Proyectos: {node.proyectos_activos}</div>
                          <div>Inversión: S/ {node.inversion_anual.toLocaleString()}</div>
                          <div>Ejecución: {node.ejecucion_presupuestal}%</div>
                          <div>Latencia: {node.latencia}ms</div>
                          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-center space-x-6 mt-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-green-500 rounded"></div>
                      <span className="text-gray-600">Normal (≥85% ejecución)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                      <span className="text-gray-600">Alerta (70-84% ejecución)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 bg-red-500 rounded"></div>
                      <span className="text-gray-600">Crítico (&lt;70% ejecución)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Distribución por sector */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-4">Distribución de Proyectos por Sector</h4>
                <p className="text-sm text-gray-600 mb-4">Avance de ejecución presupuestal por macrosector nacional.</p>
                <div className="space-y-3">
                  {Object.entries(macrosectores).map(([key, macrosector]) => {
                    const totalProyectos = macrosector.sectores.length * 150
                    const porcentaje = Math.floor(Math.random() * 30) + 70
                    return (
                      <div key={key} className="bg-gray-50 p-4 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-2xl">{macrosector.icon}</span>
                            <span className="font-semibold text-sm">{macrosector.nombre}</span>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-semibold text-gray-800">{totalProyectos} proyectos</div>
                            <div className="text-xs text-gray-600">{porcentaje}% ejecutado</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-3 rounded-full transition-all duration-500 ${
                              porcentaje >= 85 ? "bg-green-600" : porcentaje >= 70 ? "bg-yellow-600" : "bg-red-600"
                            }`}
                            style={{ width: `${porcentaje}%` }}
                          ></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SECCIÓN: Reglas por Sector */}
          {activeSection === "reglas" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Configuración Nacional de Reglas de Validación</h3>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="md:col-span-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Buscar por sector, ministerio o palabra clave..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      />
                    </div>
                  </div>

                  <select
                    value={filterLevel}
                    onChange={(e) => setFilterLevel(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                  >
                    <option value="all">Todos los niveles</option>
                    <option value="nacional">Nacional</option>
                    <option value="regional">Regional</option>
                    <option value="local">Local</option>
                  </select>

                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="activo">Activo</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="revision">En revisión</option>
                  </select>
                </div>

                <div className="space-y-4">
                  {Object.entries(macrosectores).map(([key, macrosector]) => {
                    const isExpanded = expandedMacrosectors.has(key)
                    const sectoresInMacrosector = filteredSectores.filter((s) => s.macrosector === key)

                    if (sectoresInMacrosector.length === 0 && searchQuery) return null

                    return (
                      <div key={key} className="border border-gray-200 rounded-xl overflow-hidden transition-all">
                        <button
                          onClick={() => toggleMacrosector(key)}
                          className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            <span className="text-2xl">{macrosector.icon}</span>
                            <div className="text-left">
                              <h4 className="font-semibold text-gray-800">{macrosector.nombre}</h4>
                              <p className="text-sm text-gray-600">{sectoresInMacrosector.length} sectores</p>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-gray-600" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-600" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="p-4 space-y-3">
                            {sectoresInMacrosector.map((sector) => (
                              <div key={sector.id}>
                                <div className="border border-gray-200 rounded-lg p-4 hover:border-red-300 transition-colors">
                                  <div className="flex justify-between items-start mb-3">
                                    <div>
                                      <h5 className="font-semibold text-gray-800">{sector.nombre}</h5>
                                      <p className="text-sm text-gray-600">{sector.descripcion}</p>
                                      <div className="flex items-center space-x-2 mt-2">
                                        <span
                                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            sector.nivel === "nacional"
                                              ? "bg-blue-100 text-blue-800"
                                              : sector.nivel === "regional"
                                                ? "bg-green-100 text-green-800"
                                                : "bg-yellow-100 text-yellow-800"
                                          }`}
                                        >
                                          {sector.nivel}
                                        </span>
                                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                                          {sector.tipo}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex space-x-2">
                                      <button
                                        onClick={() => toggleSectorDetails(sector.id)}
                                        className="bg-gray-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-700 transition-colors"
                                      >
                                        {expandedSector === sector.id ? "Ocultar detalles" : "Ver detalles"}
                                      </button>
                                      <button className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700 transition-colors">
                                        Editar configuración
                                      </button>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                                    <div>
                                      <span className="text-gray-600">Validadores:</span>
                                      <span className="font-semibold ml-1">{sector.min_validadores}</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-600">Tolerancia precio:</span>
                                      <span className="font-semibold ml-1">{sector.tolerancia_sobreprecio}%</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-600">Timeout:</span>
                                      <span className="font-semibold ml-1">{sector.timeout_validacion}</span>
                                    </div>
                                    <div>
                                      <span className="text-gray-600">Tolerancia retraso:</span>
                                      <span className="font-semibold ml-1">{sector.tolerancia_retraso}d</span>
                                    </div>
                                  </div>
                                </div>

                                {expandedSector === sector.id && (
                                  <div className="mt-3 p-4 bg-gray-50 border-l-4 border-red-600 rounded-r-lg transition-all">
                                    <h5 className="font-semibold text-gray-800 mb-3">Información Extendida</h5>
                                    <div className="space-y-3">
                                      <div>
                                        <div className="text-sm text-gray-600 mb-1">Descripción completa</div>
                                        <div className="text-sm">{sector.descripcion}</div>
                                      </div>
                                      <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-white p-3 rounded-lg">
                                          <div className="text-sm text-gray-600">Nivel de gobierno</div>
                                          <div className="font-semibold capitalize">{sector.nivel}</div>
                                        </div>
                                        <div className="bg-white p-3 rounded-lg">
                                          <div className="text-sm text-gray-600">Tipo de proyecto</div>
                                          <div className="font-semibold capitalize">{sector.tipo}</div>
                                        </div>
                                      </div>
                                      <div>
                                        <div className="text-sm text-gray-600 mb-2">Cuadres automáticos</div>
                                        <div className="grid grid-cols-2 gap-2">
                                          <div className="flex items-center space-x-2 text-sm">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                            <span>Cuadre financiero</span>
                                          </div>
                                          <div className="flex items-center space-x-2 text-sm">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                            <span>Cuadre de precios</span>
                                          </div>
                                          <div className="flex items-center space-x-2 text-sm">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                            <span>Cuadre temporal</span>
                                          </div>
                                          <div className="flex items-center space-x-2 text-sm">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                            <span>Cuadre de cantidades</span>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                                        <div className="text-sm text-blue-800">
                                          <strong>Nota institucional:</strong> Las reglas de validación están alineadas
                                          con las directivas del Sistema Nacional de Transparencia y son auditadas
                                          periódicamente por la Contraloría General de la República.
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6">
                    <div className="text-sm text-gray-600">
                      Mostrando {(currentPage - 1) * itemsPerPage + 1} -{" "}
                      {Math.min(currentPage * itemsPerPage, filteredSectores.length)} de {filteredSectores.length}{" "}
                      sectores
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                      >
                        Anterior
                      </button>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const page = i + 1
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`px-3 py-1 border rounded-lg ${
                              currentPage === page
                                ? "bg-red-600 text-white border-red-600"
                                : "border-gray-300 hover:bg-gray-100"
                            }`}
                          >
                            {page}
                          </button>
                        )
                      })}
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === "alertas" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Sistema de Alertas Avanzado</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowAlertHistory(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                  >
                    <Activity className="w-4 h-4" />
                    <span>Ver Historial de Detecciones</span>
                  </button>
                  <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Exportar configuración</span>
                  </button>
                </div>
              </div>

              {/* KPIs for alert system */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                  <div className="text-sm text-blue-600 mb-2">Total de Triggers</div>
                  <div className="text-3xl font-bold text-blue-700">{alertTriggers.length}</div>
                  <div className="text-xs text-blue-600 mt-2">Configurados en el sistema</div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border border-red-200">
                  <div className="text-sm text-red-600 mb-2">Triggers Críticos Activos</div>
                  <div className="text-3xl font-bold text-red-700">
                    {Math.round(
                      (alertTriggers.filter((t) => t.nivel === "rojo_critico" && t.activo).length /
                        alertTriggers.length) *
                        100,
                    )}
                    %
                  </div>
                  <div className="text-xs text-red-600 mt-2">
                    {alertTriggers.filter((t) => t.nivel === "rojo_critico" && t.activo).length} de{" "}
                    {alertTriggers.length} triggers
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                  <div className="text-sm text-green-600 mb-2">Última Actualización del Motor</div>
                  <div className="text-3xl font-bold text-green-700">Hoy</div>
                  <div className="text-xs text-green-600 mt-2">03:45 AM - Sistema operativo</div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-800">
                    Triggers Configurados (
                    {
                      alertTriggers.filter(
                        (t) =>
                          t.nombre.toLowerCase().includes(alertSearchQuery.toLowerCase()) ||
                          t.tipo.toLowerCase().includes(alertSearchQuery.toLowerCase()),
                      ).length
                    }
                    )
                  </h4>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Buscar por nombre o tipo..."
                      value={alertSearchQuery}
                      onChange={(e) => setAlertSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>

                <p className="text-sm text-gray-600 mb-4">
                  Los triggers detectan automáticamente irregularidades y generan alertas según su nivel de severidad.
                  Toda activación queda registrada en la Auditoría Nacional Fractal.
                </p>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {alertTriggers
                    .filter(
                      (t) =>
                        t.nombre.toLowerCase().includes(alertSearchQuery.toLowerCase()) ||
                        t.tipo.toLowerCase().includes(alertSearchQuery.toLowerCase()),
                    )
                    .map((trigger) => (
                      <div key={trigger.id}>
                        <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:border-red-300 transition-colors">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <div className="font-semibold text-sm">{trigger.nombre}</div>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  trigger.nivel === "rojo_critico"
                                    ? "bg-red-700 text-white"
                                    : trigger.nivel === "rojo_normal"
                                      ? "bg-red-500 text-white"
                                      : trigger.nivel === "amarillo_alto"
                                        ? "bg-yellow-600 text-white"
                                        : "bg-yellow-400 text-gray-800"
                                }`}
                              >
                                {trigger.nivel.replace("_", " ")}
                              </span>
                              <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                                {trigger.tipo}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Creado por: {trigger.creado_por} | Última edición: {trigger.ultima_edicion}
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => {
                                const toast = document.createElement("div")
                                toast.className =
                                  "fixed bottom-4 right-4 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg z-50"
                                toast.textContent = `Trigger "${trigger.nombre}" ${trigger.activo ? "desactivado" : "activado"} correctamente`
                                document.body.appendChild(toast)
                                setTimeout(() => toast.remove(), 3000)
                              }}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                trigger.activo ? "bg-green-600" : "bg-gray-300"
                              }`}
                              title={
                                trigger.activo ? "Activo - Click para desactivar" : "Inactivo - Click para activar"
                              }
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  trigger.activo ? "translate-x-6" : "translate-x-1"
                                }`}
                              />
                            </button>
                            <button
                              onClick={() => toggleTriggerDetails(trigger.id)}
                              className="text-red-600 text-sm hover:text-red-800 font-semibold transition-colors"
                            >
                              {expandedTrigger === trigger.id ? "Ocultar" : "Ver detalles"}
                            </button>
                          </div>
                        </div>

                        {expandedTrigger === trigger.id && (
                          <div
                            className={`mt-2 p-4 bg-gray-50 rounded-lg border-l-4 transition-all ${
                              trigger.nivel === "rojo_critico"
                                ? "border-red-700"
                                : trigger.nivel === "rojo_normal"
                                  ? "border-red-500"
                                  : trigger.nivel === "amarillo_alto"
                                    ? "border-yellow-600"
                                    : "border-yellow-400"
                            }`}
                          >
                            <h5 className="font-semibold text-gray-800 mb-3">Detalles del Trigger</h5>
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white p-3 rounded-lg">
                                  <div className="text-sm text-gray-600">Creado por</div>
                                  <div className="font-semibold">{trigger.creado_por}</div>
                                </div>
                                <div className="bg-white p-3 rounded-lg">
                                  <div className="text-sm text-gray-600">Última edición</div>
                                  <div className="font-semibold">{trigger.ultima_edicion}</div>
                                </div>
                              </div>
                              <div>
                                <div className="text-sm text-gray-600 mb-2">Acciones automáticas</div>
                                <div className="space-y-2">
                                  <div className="flex items-center space-x-2 text-sm">
                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                    <span>Notificación al comité de validación</span>
                                  </div>
                                  <div className="flex items-center space-x-2 text-sm">
                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                    <span>Registro en auditoría del sistema</span>
                                  </div>
                                  {(trigger.nivel === "rojo_critico" || trigger.nivel === "rojo_normal") && (
                                    <div className="flex items-center space-x-2 text-sm">
                                      <AlertTriangle className="w-4 h-4 text-red-600" />
                                      <span>Alerta a fiscalía anticorrupción</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                                <div className="text-sm text-blue-800">
                                  <strong>Área responsable:</strong>{" "}
                                  {trigger.tipo === "financiero"
                                    ? "Ministerio de Economía y Finanzas"
                                    : trigger.tipo === "legal"
                                      ? "Contraloría General de la República"
                                      : "Comité Nacional de Validación"}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>

              {showAlertHistory && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-y-auto">
                    <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
                      <h3 className="text-lg font-semibold">Historial de Detecciones de Alertas</h3>
                      <button onClick={() => setShowAlertHistory(false)} className="text-gray-500 hover:text-gray-700">
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                    <div className="p-6">
                      <p className="text-sm text-gray-600 mb-4">
                        Registro de todas las alertas emitidas por el sistema en los últimos 30 días.
                      </p>
                      <div className="space-y-3">
                        {[
                          {
                            fecha: "2024-01-20 14:32",
                            trigger: "Sobreprecio >25%",
                            proyecto: "Carretera Lima-Huacho",
                            nivel: "rojo_critico",
                          },
                          {
                            fecha: "2024-01-20 11:15",
                            trigger: "Retraso >60 días",
                            proyecto: "Hospital Regional Cusco",
                            nivel: "rojo_normal",
                          },
                          {
                            fecha: "2024-01-19 16:45",
                            trigger: "Sobreprecio 15-25%",
                            proyecto: "Escuela Primaria Arequipa",
                            nivel: "amarillo_alto",
                          },
                          {
                            fecha: "2024-01-19 09:20",
                            trigger: "Documentación falsa",
                            proyecto: "Puente Peatonal Trujillo",
                            nivel: "rojo_critico",
                          },
                          {
                            fecha: "2024-01-18 13:50",
                            trigger: "Mismo proveedor en 5+ proyectos",
                            proyecto: "Múltiples proyectos",
                            nivel: "amarillo_alto",
                          },
                        ].map((alerta, idx) => (
                          <div
                            key={idx}
                            className="border border-gray-200 rounded-lg p-4 hover:border-red-300 transition-colors"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-semibold text-sm">{alerta.trigger}</div>
                                <div className="text-xs text-gray-600 mt-1">Proyecto: {alerta.proyecto}</div>
                                <div className="text-xs text-gray-500 mt-1">{alerta.fecha}</div>
                              </div>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  alerta.nivel === "rojo_critico"
                                    ? "bg-red-700 text-white"
                                    : alerta.nivel === "rojo_normal"
                                      ? "bg-red-500 text-white"
                                      : "bg-yellow-600 text-white"
                                }`}
                              >
                                {alerta.nivel.replace("_", " ")}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeSection === "integraciones" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Gestión de Integraciones</h3>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar integraciones..."
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Sistemas Gubernamentales</h4>
                  <div className="space-y-3">
                    {integraciones.gubernamentales.map((sistema, index) => (
                      <div key={index}>
                        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-red-300 transition-colors">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <div className="font-semibold">{sistema.nombre}</div>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  sistema.estado === "conectado"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                }`}
                              >
                                {sistema.estado}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600 mt-1">
                              Última sincronización: {sistema.ultima_sincronizacion}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Tiempo de respuesta: {sistema.tiempo_respuesta}ms
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => toggleIntegrationDetails(sistema.nombre)}
                              className="bg-gray-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-700 transition-colors"
                            >
                              {expandedIntegration === sistema.nombre ? "Ocultar" : "Ver detalles técnicos"}
                            </button>
                            <button className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700 flex items-center space-x-1 transition-colors">
                              <RefreshCw className="w-3 h-3" />
                              <span>Reconectar</span>
                            </button>
                          </div>
                        </div>

                        {expandedIntegration === sistema.nombre && (
                          <div className="mt-2 p-4 bg-gray-50 border-l-4 border-green-600 rounded-r-lg transition-all">
                            <h5 className="font-semibold text-gray-800 mb-3">Información Técnica</h5>
                            <div className="space-y-3">
                              <div className="bg-white p-3 rounded-lg">
                                <div className="text-sm text-gray-600">Endpoint</div>
                                <div className="font-mono text-sm break-all">
                                  https://api.{sistema.nombre.toLowerCase().replace(" ", "")}.gob.pe/v1
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white p-3 rounded-lg">
                                  <div className="text-sm text-gray-600">Tiempo de respuesta</div>
                                  <div className="font-semibold">{sistema.tiempo_respuesta}ms</div>
                                </div>
                                <div className="bg-white p-3 rounded-lg">
                                  <div className="text-sm text-gray-600">Último error</div>
                                  <div className="font-semibold">{sistema.ultimo_error || "Ninguno"}</div>
                                </div>
                              </div>
                              <div>
                                <div className="text-sm text-gray-600 mb-2">Log de actividad reciente</div>
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                                    <span className="text-gray-700">Sincronización exitosa</span>
                                    <span className="text-gray-500">{sistema.ultima_sincronizacion}</span>
                                  </div>
                                  <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                                    <span className="text-gray-700">Sincronización exitosa</span>
                                    <span className="text-gray-500">Ayer, 02:00 AM</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">APIs Comerciales</h4>
                  <div className="space-y-3">
                    {integraciones.comerciales.map((api, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                      >
                        <div>
                          <div className="flex items-center space-x-3">
                            <div className="font-semibold">{api.nombre}</div>
                            <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                              {api.estado}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">{api.proposito}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            Tiempo de respuesta: {api.tiempo_respuesta}ms
                          </div>
                        </div>
                        <button
                          // onClick={() => openSidePanel({ type: "integracion", data: api })}
                          className="bg-gray-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-700"
                        >
                          Ver detalles
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">APIs Analíticas</h4>
                  <div className="space-y-3">
                    {integraciones.analiticas.map((api, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                      >
                        <div>
                          <div className="flex items-center space-x-3">
                            <div className="font-semibold">{api.nombre}</div>
                            <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                              {api.estado}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">{api.proposito}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            Tiempo de respuesta: {api.tiempo_respuesta}ms
                          </div>
                        </div>
                        <button
                          // onClick={() => openSidePanel({ type: "integracion", data: api })}
                          className="bg-gray-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-700"
                        >
                          Ver detalles
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === "usuarios" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Gestión de Usuarios y Roles</h3>
                  <p className="text-sm text-gray-600 mt-1">Total de usuarios: {totalUsers}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => showToast("Formulario de creación de usuario abierto", "info")}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Crear Usuario</span>
                  </button>
                  <button
                    onClick={() => showToast("Exportando usuarios a CSV...", "info")}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar CSV</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Buscar por nombre, correo o institución..."
                    value={userSearchQuery}
                    onChange={(e) => {
                      setUserSearchQuery(e.target.value)
                      setUsersPage(1)
                    }}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <select
                  value={filterRole}
                  onChange={(e) => {
                    setFilterRole(e.target.value)
                    setUsersPage(1)
                  }}
                  className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">Todos los roles</option>
                  <option value="Funcionario MEF">Funcionario MEF</option>
                  <option value="Auditor Nacional">Auditor Nacional</option>
                  <option value="Validador Técnico">Validador Técnico</option>
                  <option value="Ciudadano Validador">Ciudadano Validador</option>
                  <option value="Administrador Regional">Administrador Regional</option>
                </select>
                <select
                  value={filterUserStatus}
                  onChange={(e) => {
                    setFilterUserStatus(e.target.value)
                    setUsersPage(1)
                  }}
                  className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">Todos los estados</option>
                  <option value="activo">Activo</option>
                  <option value="suspendido">Suspendido</option>
                  <option value="inactivo">Inactivo</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Usuario</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Rol</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Institución</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                        Último Acceso
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Estado</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paginatedUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-sm text-gray-800">{user.nombre}</div>
                          <div className="text-xs text-gray-500">{user.email}</div>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800 font-semibold">
                            {user.rol}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{user.institucion}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{user.ultimo_acceso}</td>
                        <td className="px-4 py-3 text-sm">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              user.estado === "activo"
                                ? "bg-green-100 text-green-800"
                                : user.estado === "suspendido"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {user.estado}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => showToast(`Reasignando rol de ${user.nombre}`, "info")}
                              className="text-blue-600 hover:text-blue-800 p-1"
                              title="Reasignar rol"
                            >
                              <UserCog className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => showToast(`Contraseña restablecida para ${user.nombre}`, "success")}
                              className="text-yellow-600 hover:text-yellow-800 p-1"
                              title="Restablecer contraseña"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => showToast(`Usuario ${user.nombre} suspendido`, "success")}
                              className="text-red-600 hover:text-red-800 p-1"
                              title="Suspender usuario"
                            >
                              <UserX className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600">Mostrar</span>
                  <select
                    value={usersPerPage}
                    onChange={(e) => {
                      setUsersPerPage(Number(e.target.value))
                      setUsersPage(1)
                    }}
                    className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                  <span className="text-sm text-gray-600">registros por página</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setUsersPage(Math.max(1, usersPage - 1))}
                    disabled={usersPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Anterior
                  </button>
                  <span className="text-sm text-gray-600">
                    Página {usersPage} de {totalUsersPages}
                  </span>
                  <button
                    onClick={() => setUsersPage(Math.min(totalUsersPages, usersPage + 1))}
                    disabled={usersPage === totalUsersPages}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Siguiente
                  </button>
                </div>
              </div>

              <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="text-sm text-blue-800">
                  <strong>Nota institucional:</strong> Toda creación de acceso queda registrada en la Auditoría Nacional
                  Fractal y notificada a la Contraloría General de la República.
                </div>
              </div>
            </div>
          )}

          {activeSection === "nodos" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Monitoreo de Nodos Regionales</h3>
                {/* Export CSV button */}
                <button className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Exportar CSV</span>
                </button>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-4">Indicadores Nacionales</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="bg-green-50 p-4 rounded-xl text-center border border-green-200">
                    <div className="text-3xl font-bold text-green-700">
                      {regionalNodes.filter((n) => n.estado === "normal").length}
                    </div>
                    <div className="text-sm text-green-600">Nodos Sincronizados</div>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-xl text-center border border-yellow-200">
                    <div className="text-3xl font-bold text-yellow-700">
                      {regionalNodes.filter((n) => n.estado === "lento").length}
                    </div>
                    <div className="text-sm text-yellow-600">Nodos Lentos</div>
                  </div>
                  <div className="bg-red-50 p-4 rounded-xl text-center border border-red-200">
                    <div className="text-3xl font-bold text-red-700">
                      {regionalNodes.filter((n) => n.estado === "desconectado").length}
                    </div>
                    <div className="text-sm text-red-600">Nodos Desconectados</div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-xl text-center border border-blue-200">
                    <div className="text-2xl font-bold text-blue-700">
                      S/ {(totalInvestment / 1000000000).toFixed(1)}B
                    </div>
                    <div className="text-sm text-blue-600">Inversión Total Nacional</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-xl text-center border border-purple-200">
                    <div className="text-3xl font-bold text-purple-700">{averageExecution}%</div>
                    <div className="text-sm text-purple-600">Ejecución Presupuestal Promedio</div>
                  </div>
                </div>
              </div>

              <div className="mb-6 grid grid-cols-1 md:grid-cols-5 gap-4">
                <input
                  type="text"
                  placeholder="Buscar región..."
                  value={searchRegion}
                  onChange={(e) => setSearchRegion(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg text-sm"
                  aria-label="Buscar región"
                />
                <select
                  value={filterFiscalYear}
                  onChange={(e) => setFilterFiscalYear(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg text-sm"
                  aria-label="Filtrar por año fiscal"
                >
                  <option value="2025">Año Fiscal 2025</option>
                  <option value="2024">Año Fiscal 2024</option>
                  <option value="2023">Año Fiscal 2023</option>
                </select>
                <select
                  value={filterNodeStatus}
                  onChange={(e) => setFilterNodeStatus(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg text-sm"
                  aria-label="Filtrar por estado de nodo"
                >
                  <option value="all">Todos los estados</option>
                  <option value="normal">Normal</option>
                  <option value="lento">Lento</option>
                  <option value="desconectado">Desconectado</option>
                </select>
                <select
                  value={filterSector}
                  onChange={(e) => setFilterSector(e.target.value)}
                  className="p-2 border border-gray-300 rounded-lg text-sm"
                  aria-label="Filtrar por sector"
                >
                  <option value="all">Todos los sectores</option>
                  <option value="Infraestructura">Infraestructura</option>
                  <option value="Educación">Educación</option>
                  <option value="Salud">Salud</option>
                  <option value="Agricultura">Agricultura</option>
                  <option value="Medio Ambiente">Medio Ambiente</option>
                </select>
                <button className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 text-sm">
                  Limpiar filtros
                </button>
              </div>

              <div>
                <h4 className="font-semibold text-gray-800 mb-4">
                  Nodos Regionales ({filteredNodes.length} de {regionalNodes.length})
                </h4>
                <div className="space-y-3">
                  {filteredNodes.map((node) => (
                    <div key={node.id}>
                      <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-red-300 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div
                              className={`w-4 h-4 rounded-full ${
                                node.estado === "normal"
                                  ? "bg-green-500"
                                  : node.estado === "lento"
                                    ? "bg-yellow-500"
                                    : "bg-red-500"
                              }`}
                            ></div>
                            <div className="font-semibold text-lg">{node.region}</div>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                node.estado === "normal"
                                  ? "bg-green-100 text-green-800"
                                  : node.estado === "lento"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-red-100 text-red-800"
                              }`}
                            >
                              {node.estado}
                            </span>
                            <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                              {node.sector_principal}
                            </span>
                          </div>

                          {/* Technical data */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3 text-sm">
                            <div>
                              <span className="text-gray-600">Latencia:</span>
                              <span className="font-semibold ml-1">{node.latencia}ms</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Proyectos:</span>
                              <span className="font-semibold ml-1">{node.proyectos_activos}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Capacidad:</span>
                              <span className="font-semibold ml-1">{node.capacidad}%</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Última sync:</span>
                              <span className="font-semibold ml-1">{node.ultima_sincronizacion}</span>
                            </div>
                          </div>

                          {/* Economic data */}
                          <div className="grid grid-cols-3 gap-4 text-sm bg-blue-50 p-3 rounded-lg">
                            <div>
                              <span className="text-gray-600">Inversión Anual:</span>
                              <span className="font-semibold ml-1 text-blue-700">
                                S/ {(node.inversion_anual / 1000000).toFixed(0)}M
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Ejecución:</span>
                              <span
                                className={`font-semibold ml-1 ${
                                  node.ejecucion_presupuestal >= 85
                                    ? "text-green-700"
                                    : node.ejecucion_presupuestal >= 70
                                      ? "text-yellow-700"
                                      : "text-red-700"
                                }`}
                              >
                                {node.ejecucion_presupuestal}%
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-600">Reintegros:</span>
                              <span className="font-semibold ml-1 text-purple-700">
                                S/ {(node.reintegros / 1000000).toFixed(0)}M
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => toggleNodeDetails(node.id)}
                            className="bg-gray-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-gray-700 transition-colors"
                            aria-label={`${expandedNode === node.id ? "Ocultar" : "Ver"} logs de ${node.region}`}
                          >
                            {expandedNode === node.id ? "Ocultar logs" : "Ver logs"}
                          </button>
                          {node.estado === "desconectado" && (
                            <button className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-700 flex items-center space-x-1 transition-colors">
                              <RefreshCw className="w-3 h-3" />
                              <span>Reconectar</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {expandedNode === node.id && (
                        <div
                          className={`mt-2 p-4 bg-gray-50 rounded-lg border-l-4 transition-all ${
                            node.estado === "normal"
                              ? "border-green-600"
                              : node.estado === "lento"
                                ? "border-yellow-600"
                                : "border-red-600"
                          }`}
                        >
                          <h5 className="font-semibold text-gray-800 mb-3">Logs del Nodo {node.region}</h5>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                              <span className="text-gray-700">Sincronización exitosa</span>
                              <span className="text-gray-500">{node.ultima_sincronizacion}</span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                              <span className="text-gray-700">Backup regional completado</span>
                              <span className="text-gray-500">Ayer, 02:00 AM</span>
                            </div>
                            <div className="flex items-center justify-between p-2 bg-white rounded text-sm">
                              <span className="text-gray-700">Validación de proyectos</span>
                              <span className="text-gray-500">Ayer, 18:30 PM</span>
                            </div>
                            {node.estado === "desconectado" && (
                              <div className="flex items-center justify-between p-2 bg-red-50 rounded text-sm border border-red-200">
                                <span className="text-red-700 font-semibold">Conexión perdida</span>
                                <span className="text-red-600">Ayer, 10:30 PM</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {filteredNodes.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No se encontraron nodos que coincidan con los filtros seleccionados.
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === "auditoria" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold">Auditoría del Sistema</h3>
                  <p className="text-sm text-gray-600 mt-1">Total de eventos: {totalAuditLogs}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => showToast("Exportando auditoría a CSV...", "info")}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar CSV</span>
                  </button>
                  <button
                    onClick={() => showToast("Exportando auditoría a PDF...", "info")}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar PDF</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold text-blue-700">12</div>
                  <div className="text-sm text-blue-600">Cambios hoy</div>
                </div>
                <div className="bg-green-50 p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold text-green-700">84</div>
                  <div className="text-sm text-green-600">Cambios semana</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold text-purple-700">156</div>
                  <div className="text-sm text-purple-600">Usuarios activos</div>
                </div>
                <div className="bg-red-50 p-4 rounded-xl text-center">
                  <div className="text-2xl font-bold text-red-700">3</div>
                  <div className="text-sm text-red-600">Errores sistema</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar por usuario o módulo..."
                    value={auditSearchQuery}
                    onChange={(e) => {
                      setAuditSearchQuery(e.target.value)
                      setAuditPage(1)
                    }}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                  />
                </div>
                <select
                  value={auditDateRange}
                  onChange={(e) => {
                    setAuditDateRange(e.target.value)
                    setAuditPage(1)
                  }}
                  className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                >
                  <option value="day">Último día</option>
                  <option value="week">Última semana</option>
                  <option value="month">Último mes</option>
                  <option value="all">Todo el período</option>
                </select>
                <select
                  value={auditEventType}
                  onChange={(e) => {
                    setAuditEventType(e.target.value)
                    setAuditPage(1)
                  }}
                  className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">Todos los tipos</option>
                  <option value="Configuración">Configuración</option>
                  <option value="Acceso">Acceso</option>
                  <option value="Modificación">Modificación</option>
                  <option value="Exportación">Exportación</option>
                </select>
                <select
                  value={auditResult}
                  onChange={(e) => {
                    setAuditResult(e.target.value)
                    setAuditPage(1)
                  }}
                  className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                >
                  <option value="all">Todos los resultados</option>
                  <option value="Exitoso">Exitoso</option>
                  <option value="Error">Error</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Fecha</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Usuario</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Acción</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Módulo</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">IP</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Resultado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paginatedAuditLogs.map((log, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-700">{log.fecha}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-800">{log.usuario}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{log.accion}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">{log.modulo}</span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          <span className="cursor-help" title={`Geolocalización: Lima, Perú (aproximado)`}>
                            {log.ip}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <span
                            className={`px-2 py-1 rounded-full text-xs flex items-center space-x-1 w-fit ${
                              log.resultado === "Exitoso" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}
                          >
                            {log.resultado === "Exitoso" ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            <span>{log.resultado}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Mostrando {(auditPage - 1) * auditPerPage + 1} - {Math.min(auditPage * auditPerPage, totalAuditLogs)}{" "}
                  de {totalAuditLogs} eventos
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setAuditPage(Math.max(1, auditPage - 1))}
                    disabled={auditPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Anterior
                  </button>
                  <span className="text-sm text-gray-600">
                    Página {auditPage} de {totalAuditPages}
                  </span>
                  <button
                    onClick={() => setAuditPage(Math.min(totalAuditPages, auditPage + 1))}
                    disabled={auditPage === totalAuditPages}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeSection === "seguridad" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-6">Configuración de Seguridad</h3>

              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Políticas de Seguridad</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <div className="font-semibold">Tiempo de sesión</div>
                        <div className="text-sm text-gray-600">Duración máxima de sesión activa</div>
                      </div>
                      <select className="p-2 border border-gray-300 rounded-lg">
                        <option>10 minutos</option>
                        <option>30 minutos</option>
                        <option>1 hora</option>
                        <option>2 horas</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <div className="font-semibold">Intentos fallidos</div>
                        <div className="text-sm text-gray-600">Número de intentos antes de bloqueo</div>
                      </div>
                      <select className="p-2 border border-gray-300 rounded-lg">
                        <option>3 intentos</option>
                        <option>5 intentos</option>
                        <option>10 intentos</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <div className="font-semibold">Verificación multifactor (2FA)</div>
                        <div className="text-sm text-gray-600">Requerir código de verificación</div>
                      </div>
                      <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                        Activado
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <div className="font-semibold">Dispositivos confiables</div>
                        <div className="text-sm text-gray-600">Permitir recordar dispositivos</div>
                      </div>
                      <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                        Activado
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Registros de Autenticación Recientes</h4>
                  <div className="space-y-2">
                    {[
                      {
                        fecha: "2024-01-20 08:15",
                        usuario: "admin_sistema",
                        accion: "Login exitoso",
                        ip: "192.168.1.100",
                        dispositivo: "Chrome - Windows",
                      },
                      {
                        fecha: "2024-01-20 07:30",
                        usuario: "admin_regional",
                        accion: "Login exitoso",
                        ip: "201.240.100.45",
                        dispositivo: "Firefox - macOS",
                      },
                      {
                        fecha: "2024-01-20 06:45",
                        usuario: "auditor_nacional",
                        accion: "Login fallido",
                        ip: "192.168.1.105",
                        dispositivo: "Safari - iOS",
                      },
                    ].map((log, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                      >
                        <div>
                          <div className="flex items-center space-x-3">
                            <div className="font-semibold text-sm">{log.usuario}</div>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                log.accion.includes("exitoso")
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {log.accion}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {log.fecha} | IP: {log.ip} | {log.dispositivo}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 mb-4">Firmas Digitales Activas (Ed25519)</h4>
                  <div className="space-y-2">
                    {[
                      {
                        usuario: "admin_sistema",
                        firma: "ed25519:AAAA...ZZZZ",
                        fecha_creacion: "2024-01-01",
                        estado: "activa",
                      },
                      {
                        usuario: "admin_regional",
                        firma: "ed25519:BBBB...YYYY",
                        fecha_creacion: "2024-01-05",
                        estado: "activa",
                      },
                    ].map((firma, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                      >
                        <div>
                          <div className="font-semibold text-sm">{firma.usuario}</div>
                          <div className="text-xs text-gray-500 mt-1 font-mono">{firma.firma}</div>
                          <div className="text-xs text-gray-500 mt-1">Creada: {firma.fecha_creacion}</div>
                        </div>
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          {firma.estado}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === "backup" && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold">Gestión de Backups</h3>
                <button
                  onClick={() => setShowBackupConfirmation(true)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2"
                >
                  <Database className="w-4 h-4" />
                  <span>Generar backup inmediato</span>
                </button>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-4">Capacidad de Almacenamiento</h4>
                <div className="bg-gray-50 p-4 rounded-xl">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-600">Usado: 45.2 GB</span>
                    <span className="text-sm text-gray-600">Total: 100 GB</span>
                  </div>
                  <div
                    className="w-full bg-gray-200 rounded-full h-3 cursor-help"
                    title="Capacidad de almacenamiento: 45.2 GB de 100 GB utilizados"
                  >
                    <div className="bg-red-600 h-3 rounded-full transition-all" style={{ width: "45%" }}></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">45% utilizado • 54.8 GB disponibles</div>
                </div>
              </div>

              <div className="mb-6">
                <h4 className="font-semibold text-gray-800 mb-4">Estado de Replicación</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { nodo: "Nodo Nacional (Lima)", estado: "sincronizado", ultima_replica: "Hoy, 02:00 AM" },
                    { nodo: "Nodo Regional (Arequipa)", estado: "sincronizado", ultima_replica: "Hoy, 02:15 AM" },
                    { nodo: "Nodo Regional (Cusco)", estado: "sincronizado", ultima_replica: "Hoy, 02:30 AM" },
                  ].map((nodo, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <div className="font-semibold text-sm">{nodo.nodo}</div>
                      </div>
                      <div className="text-xs text-gray-600">Última réplica: {nodo.ultima_replica}</div>
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 inline-block mt-2">
                        {nodo.estado}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-800">Historial de Backups</h4>
                  <div className="flex space-x-2">
                    <select
                      value={backupTypeFilter}
                      onChange={(e) => {
                        setBackupTypeFilter(e.target.value)
                        setBackupPage(1)
                      }}
                      className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                    >
                      <option value="all">Todos los tipos</option>
                      <option value="automatico">Automático</option>
                      <option value="manual">Manual</option>
                    </select>
                    <select
                      value={backupStatusFilter}
                      onChange={(e) => {
                        setBackupStatusFilter(e.target.value)
                        setBackupPage(1)
                      }}
                      className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500"
                    >
                      <option value="all">Todos los estados</option>
                      <option value="completado">Completado</option>
                      <option value="en_progreso">En progreso</option>
                      <option value="fallido">Fallido</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-3">
                  {paginatedBackupHistory.map((backup, idx) => (
                    <div
                      key={idx}
                      className="p-4 border border-gray-200 rounded-lg hover:border-red-300 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm font-medium text-gray-800">{backup.fecha}</span>
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                backup.tipo === "automatico"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-purple-100 text-purple-700"
                              }`}
                            >
                              {backup.tipo}
                            </span>
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                backup.estado === "Completado"
                                  ? "bg-green-100 text-green-700"
                                  : backup.estado === "En progreso"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                              }`}
                            >
                              {backup.estado}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            Tamaño: {backup.tamano} • Duración: {backup.duracion} • Nodo: {backup.ubicacion}
                          </p>
                        </div>
                        <button className="text-red-600 hover:text-red-700 text-sm font-medium">Descargar</button>
                      </div>
                    </div>
                  ))}
                </div>

                {totalBackupPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      Mostrando {(backupPage - 1) * backupPerPage + 1} -{" "}
                      {Math.min(backupPage * backupPerPage, filteredBackupHistory.length)} de{" "}
                      {filteredBackupHistory.length} backups
                    </p>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setBackupPage((p) => Math.max(1, p - 1))}
                        disabled={backupPage === 1}
                        className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        Anterior
                      </button>
                      <span className="px-3 py-1 text-sm text-gray-600">
                        Página {backupPage} de {totalBackupPages}
                      </span>
                      <button
                        onClick={() => setBackupPage((p) => Math.min(totalBackupPages, p + 1))}
                        disabled={backupPage === totalBackupPages}
                        className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                      >
                        Siguiente
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {showBackupConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Database className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Confirmar Backup Inmediato</h3>
            </div>
            <p className="text-gray-600 mb-6">
              ¿Está seguro de generar un backup completo del sistema ahora? Este proceso puede tardar varios minutos y
              quedará registrado en la Auditoría Nacional Fractal.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowBackupConfirmation(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleGenerateBackup}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Confirmar y Generar
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2 z-50 animate-in slide-in-from-bottom">
          <CheckCircle className="w-5 h-5" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}

export default AdminConfigurationPanel
