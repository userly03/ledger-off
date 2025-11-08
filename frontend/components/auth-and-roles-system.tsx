"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import {
  Shield,
  UserCheck,
  Building,
  Eye,
  ArrowRight,
  CheckCircle,
  MapPin,
  Bell,
  TrendingUp,
  Settings,
  Users,
  AlertTriangle,
  Upload,
  FileCheck,
  ArrowLeft,
  Phone,
  Mail,
  Camera,
  Award,
  BookOpen,
  UserPlus,
  Briefcase,
  FileText,
  AlertCircle,
  Clock,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"

import mockUsers from "@/data/mock_users.json"

const isDevelopmentMode = process.env.NODE_ENV === "development"

interface AuthAndRolesSystemProps {
  onAuthComplete: (userRole: "citizen" | "validator" | "official" | "admin", isCitizenAppRedirect?: boolean) => void
}

const peruRegions = {
  Lima: {
    "Lima Metropolitana": [
      "Lima Cercado",
      "Miraflores",
      "San Isidro",
      "Santiago de Surco",
      "San Borja",
      "La Molina",
      "Barranco",
      "Jesús María",
      "Lince",
      "Magdalena",
      "Pueblo Libre",
      "San Miguel",
    ],
    Callao: ["Callao", "Bellavista", "Carmen de la Legua", "La Perla", "La Punta", "Ventanilla"],
  },
  Arequipa: {
    Arequipa: ["Arequipa", "Cayma", "Cerro Colorado", "Characato", "Chiguata", "Jacobo Hunter", "Mariano Melgar"],
    Camaná: ["Camaná", "José María Quimper", "Mariano Nicolás Valcárcel", "Mariscal Cáceres"],
  },
  Cusco: {
    Cusco: ["Cusco", "Ccorca", "Poroy", "San Jerónimo", "San Sebastián", "Santiago", "Saylla", "Wanchaq"],
    "La Convención": ["Santa Ana", "Echarate", "Huayopata", "Maranura", "Ocobamba"],
  },
  Piura: {
    Piura: ["Piura", "Castilla", "Catacaos", "Cura Mori", "El Tallán", "La Arena", "La Unión"],
    Sullana: ["Sullana", "Bellavista", "Ignacio Escudero", "Lancones", "Marcavelica"],
  },
  "La Libertad": {
    Trujillo: ["Trujillo", "El Porvenir", "Florencia de Mora", "Huanchaco", "La Esperanza", "Laredo", "Moche"],
    Ascope: ["Ascope", "Casa Grande", "Chicama", "Chocope", "Magdalena de Cao"],
  },
  Loreto: {
    Maynas: ["Iquitos", "Alto Nanay", "Fernando Lores", "Indiana", "Las Amazonas", "Mazan", "Napo"],
    "Alto Amazonas": ["Yurimaguas", "Balsapuerto", "Jeberos", "Lagunas", "Santa Cruz"],
  },
  Puno: {
    Puno: ["Puno", "Acora", "Amantani", "Atuncolla", "Capachica", "Chucuito", "Coata"],
    "San Román": ["Juliaca", "Cabana", "Cabanillas", "Caracoto"],
  },
}

const saveToLocalStorage = (key: string, value: any) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(value))
  }
}

const loadFromLocalStorage = (key: string, defaultValue: any = null) => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : defaultValue
  }
  return defaultValue
}

const clearLocalStorage = (keys: string[]) => {
  if (typeof window !== "undefined") {
    keys.forEach((key) => localStorage.removeItem(key))
  }
}

const AuthAndRolesSystem = ({ onAuthComplete }: AuthAndRolesSystemProps) => {
  const { login, incrementLoginAttempts, resetLoginAttempts, isAccountLocked, authState } = useAuth()
  const [currentView, setCurrentView] = useState(() => loadFromLocalStorage("fractal_currentView", "landing"))
  const [authMode, setAuthMode] = useState<"login" | "register">(() =>
    loadFromLocalStorage("fractal_authMode", "login"),
  )
  const [userType, setUserType] = useState<"citizen" | "validator" | "official" | "admin" | null>(() =>
    loadFromLocalStorage("fractal_userType", null),
  )
  const [dni, setDni] = useState(() => loadFromLocalStorage("fractal_dni", ""))
  const [email, setEmail] = useState(() => loadFromLocalStorage("fractal_email", ""))
  const [password, setPassword] = useState(() => loadFromLocalStorage("fractal_password", ""))
  const [phone, setPhone] = useState(() => loadFromLocalStorage("fractal_phone", ""))
  const [otp, setOtp] = useState(() => loadFromLocalStorage("fractal_otp", ""))
  const [selectedRegion, setSelectedRegion] = useState(() => loadFromLocalStorage("fractal_region", ""))
  const [selectedProvince, setSelectedProvince] = useState(() => loadFromLocalStorage("fractal_province", ""))
  const [selectedDistrict, setSelectedDistrict] = useState(() => loadFromLocalStorage("fractal_district", ""))
  const [certificateFile, setCertificateFile] = useState<File | null>(null)
  const [selfieFile, setSelfieFile] = useState<File | null>(null)
  const [credentialFile, setCredentialFile] = useState<File | null>(null)
  const [validatorType, setValidatorType] = useState(() => loadFromLocalStorage("fractal_validatorType", ""))
  const [validatorOtherField, setValidatorOtherField] = useState(() =>
    loadFromLocalStorage("fractal_validatorOther", ""),
  )
  const [colegiatura, setColegiatura] = useState(() => loadFromLocalStorage("fractal_colegiatura", ""))
  const [institution, setInstitution] = useState(() => loadFromLocalStorage("fractal_institution", ""))
  const [joinCommittee, setJoinCommittee] = useState(() => loadFromLocalStorage("fractal_joinCommittee", false))
  const [selectedCommittee, setSelectedCommittee] = useState(() => loadFromLocalStorage("fractal_committee", ""))
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [modalContent, setModalContent] = useState({ title: "", description: "" })

  const [mfaStep, setMfaStep] = useState<"credentials" | "otp">("credentials")
  const [mfaOtp, setMfaOtp] = useState("")
  const [generatedOtp, setGeneratedOtp] = useState("")

  const [institutionalEmail, setInstitutionalEmail] = useState(() =>
    loadFromLocalStorage("fractal_institutional_email", ""),
  )

  const [isLoading, setIsLoading] = useState(false)

  const firstInputRef = useRef<HTMLInputElement>(null)

  const [lockoutTimeRemaining, setLockoutTimeRemaining] = useState(0)

  useEffect(() => {
    saveToLocalStorage("fractal_currentView", currentView)
  }, [currentView])

  useEffect(() => {
    saveToLocalStorage("fractal_authMode", authMode)
  }, [authMode])

  useEffect(() => {
    saveToLocalStorage("fractal_userType", userType)
  }, [userType])

  useEffect(() => {
    saveToLocalStorage("fractal_dni", dni)
  }, [dni])

  useEffect(() => {
    saveToLocalStorage("fractal_email", email)
  }, [email])

  useEffect(() => {
    saveToLocalStorage("fractal_password", password)
  }, [password])

  useEffect(() => {
    saveToLocalStorage("fractal_phone", phone)
  }, [phone])

  useEffect(() => {
    saveToLocalStorage("fractal_otp", otp)
  }, [otp])

  useEffect(() => {
    saveToLocalStorage("fractal_region", selectedRegion)
  }, [selectedRegion])

  useEffect(() => {
    saveToLocalStorage("fractal_province", selectedProvince)
  }, [selectedProvince])

  useEffect(() => {
    saveToLocalStorage("fractal_district", selectedDistrict)
  }, [selectedDistrict])

  useEffect(() => {
    saveToLocalStorage("fractal_validatorType", validatorType)
  }, [validatorType])

  useEffect(() => {
    saveToLocalStorage("fractal_validatorOther", validatorOtherField)
  }, [validatorOtherField])

  useEffect(() => {
    saveToLocalStorage("fractal_colegiatura", colegiatura)
  }, [colegiatura])

  useEffect(() => {
    saveToLocalStorage("fractal_institution", institution)
  }, [institution])

  useEffect(() => {
    saveToLocalStorage("fractal_joinCommittee", joinCommittee)
  }, [joinCommittee])

  useEffect(() => {
    saveToLocalStorage("fractal_committee", selectedCommittee)
  }, [selectedCommittee])

  // Save institutional email
  useEffect(() => {
    saveToLocalStorage("fractal_institutional_email", institutionalEmail)
  }, [institutionalEmail])

  useEffect(() => {
    if (firstInputRef.current) {
      firstInputRef.current.focus()
    }
  }, [currentView, mfaStep])

  useEffect(() => {
    if (isAccountLocked()) {
      const interval = setInterval(() => {
        const timeSinceLock = Date.now() - (authState.lastLoginAttempt || 0)
        const remaining = Math.max(0, 15 * 60 * 1000 - timeSinceLock)
        setLockoutTimeRemaining(remaining)

        if (remaining === 0) {
          resetLoginAttempts()
        }
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [authState.lastLoginAttempt, isAccountLocked, resetLoginAttempts])

  const formatLockoutTime = (ms: number): string => {
    const minutes = Math.floor(ms / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  const showInfo = (title: string, description: string) => {
    setModalContent({ title, description })
    setShowInfoModal(true)
  }

  const isInstitutionalEmail = (email: string): boolean => {
    const institutionalDomains = [
      "@mef.gob.pe",
      "@contraloria.gob.pe",
      "@pcm.gob.pe",
      "@minsa.gob.pe",
      "@minedu.gob.pe",
      "@mtc.gob.pe",
      "@institucion.gob.pe",
    ]
    return institutionalDomains.some((domain) => email.toLowerCase().endsWith(domain))
  }

  const generateOtp = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  const isStrongPassword = (password: string): boolean => {
    // At least 12 chars, 1 uppercase, 1 number, 1 symbol
    const minLength = password.length >= 12
    const hasUppercase = /[A-Z]/.test(password)
    const hasNumber = /[0-9]/.test(password)
    const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password)
    return minLength && hasUppercase && hasNumber && hasSymbol
  }

  const LandingView = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl flex items-center justify-center">
              <Shield className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Fractal Ledger</h1>
          <p className="text-xl text-gray-600">Sistema Nacional de Transparencia del Perú</p>
          <p className="text-sm text-gray-500 mt-2">Quipu Digital del Futuro</p>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">¿Quién eres?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Citizen */}
            <button
              onClick={() => {
                setUserType("citizen")
                setCurrentView("auth-mode")
              }}
              className="group p-6 border-2 border-blue-200 rounded-2xl hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                  <Eye className="w-6 h-6 text-blue-600 group-hover:text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">Ciudadano</h3>
                  <p className="text-sm text-gray-600">
                    Consulta proyectos en tu distrito, reporta irregularidades y participa en validaciones básicas
                  </p>
                  <div className="mt-2 text-xs text-blue-600 font-semibold">
                    Acceso: Solo lectura + validaciones básicas
                  </div>
                </div>
              </div>
            </button>

            {/* Validator */}
            <button
              onClick={() => {
                setUserType("validator")
                setCurrentView("auth-mode")
              }}
              className="group p-6 border-2 border-green-200 rounded-2xl hover:border-green-500 hover:bg-green-50 transition-all text-left"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-500 transition-colors">
                  <UserCheck className="w-6 h-6 text-green-600 group-hover:text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">Validador Profesional</h3>
                  <p className="text-sm text-gray-600">
                    Ingenieros, contadores y profesionales certificados para validar proyectos técnicos
                  </p>
                  <div className="mt-2 text-xs text-green-600 font-semibold">Acceso: Lectura + validación técnica</div>
                </div>
              </div>
            </button>

            {/* Official */}
            <button
              onClick={() => {
                setUserType("official")
                setCurrentView("auth-mode")
              }}
              className="group p-6 border-2 border-purple-200 rounded-2xl hover:border-purple-500 hover:bg-purple-50 transition-all text-left"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-500 transition-colors">
                  <Building className="w-6 h-6 text-purple-600 group-hover:text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">Funcionario Público</h3>
                  <p className="text-sm text-gray-600">
                    Personal de MEF, Contraloría, ministerios y gobiernos regionales
                  </p>
                  <div className="mt-2 text-xs text-purple-600 font-semibold">
                    Acceso: Lectura + escritura en su sector
                  </div>
                </div>
              </div>
            </button>

            {/* Admin */}
            <button
              onClick={() => {
                setUserType("admin")
                setCurrentView("auth-mode")
              }}
              className="group p-6 border-2 border-red-200 rounded-2xl hover:border-red-600 hover:bg-red-50 transition-all text-left"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-600 transition-colors">
                  <Shield className="w-6 h-6 text-red-600 group-hover:text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">Administrador</h3>
                  <p className="text-sm text-gray-600">
                    Gestión completa del sistema, usuarios, configuración y seguridad
                  </p>
                  <div className="mt-2 text-xs text-red-600 font-semibold">Acceso: Control total del sistema</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="text-center text-sm text-gray-500">
          <p>Sistema protegido con certificados digitales y verificación de identidad</p>
        </div>
      </div>
    </div>
  )

  const AuthModeView = () => {
    const roleConfig = {
      citizen: { color: "blue", name: "Ciudadano", icon: Eye },
      validator: { color: "green", name: "Validador Profesional", icon: UserCheck },
      official: { color: "purple", name: "Funcionario Público", icon: Building },
      admin: { color: "red", name: "Administrador", icon: Shield },
    }

    const config = roleConfig[userType!]
    const Icon = config.icon

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <button
            onClick={() => setCurrentView("landing")}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </button>

          <div className="text-center mb-8">
            <div
              className={`w-16 h-16 bg-${config.color}-100 rounded-2xl flex items-center justify-center mx-auto mb-4`}
            >
              <Icon className={`w-8 h-8 text-${config.color}-600`} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{config.name}</h1>
            <p className="text-gray-600">Selecciona una opción</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => {
                setAuthMode("login")
                setCurrentView("login")
              }}
              className={`w-full p-4 border-2 border-${config.color}-200 rounded-xl hover:border-${config.color}-500 hover:bg-${config.color}-50 transition-all text-left`}
            >
              <div className="font-bold text-gray-900 mb-1">Ya tengo una cuenta</div>
              <div className="text-sm text-gray-600">Iniciar sesión con mis credenciales</div>
            </button>

            {userType === "citizen" && (
              <button
                onClick={() => {
                  setAuthMode("register")
                  setCurrentView("register-citizen")
                }}
                className={`w-full p-4 border-2 border-${config.color}-200 rounded-xl hover:border-${config.color}-500 hover:bg-${config.color}-50 transition-all text-left`}
              >
                <div className="font-bold text-gray-900 mb-1">Soy nuevo</div>
                <div className="text-sm text-gray-600">Registrarme con mi DNI</div>
              </button>
            )}

            {userType === "validator" && (
              <button
                onClick={() => {
                  setAuthMode("register")
                  setCurrentView("register-validator")
                }}
                className={`w-full p-4 border-2 border-${config.color}-200 rounded-xl hover:border-${config.color}-500 hover:bg-${config.color}-50 transition-all text-left`}
              >
                <div className="font-bold text-gray-900 mb-1">Registrarme como Profesional</div>
                <div className="text-sm text-gray-600">Validar credenciales y completar capacitación</div>
              </button>
            )}

            {userType === "official" && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Shield className="w-5 h-5 text-purple-600 mt-0.5" />
                  <div className="text-sm text-purple-800">
                    <div className="font-semibold mb-1">Acceso Restringido</div>
                    <div>Solo personal autorizado con correo institucional puede acceder al sistema</div>
                  </div>
                </div>
              </div>
            )}

            {userType === "admin" && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Shield className="w-5 h-5 text-red-600 mt-0.5 animate-pulse" />
                  <div className="text-sm text-red-800">
                    <div className="font-semibold mb-1">Acceso restringido a personal autorizado</div>
                    <div>Sistema Nacional de Transparencia Fractal - Autenticación multifactor requerida</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  const LoginView = () => {
    const accountLocked = isAccountLocked()
    const [loginError, setLoginError] = useState("")

    const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault()
      setIsLoading(true)
      setLoginError("")

      await new Promise((resolve) => setTimeout(resolve, 500))

      // Check if account is locked
      if (accountLocked) {
        setLoginError(`Cuenta bloqueada. Intenta en ${formatLockoutTime(lockoutTimeRemaining)}`)
        setIsLoading(false)
        return
      }

      if (isDevelopmentMode) {
        // Admin login
        if (userType === "admin") {
          if (email === mockUsers.admin.email && password === mockUsers.admin.password) {
            // Skip MFA in development mode
            console.log("[v0] Development mode: Skipping MFA for admin")
            resetLoginAttempts()
            login("admin", { email, name: mockUsers.admin.name }, "dev_token_admin")
            onAuthComplete("admin")
            setIsLoading(false)
            return
          } else {
            setLoginError("Credenciales incorrectas. Usa: admin@fractal.gov.pe / Admin1234@Fractal")
            incrementLoginAttempts()
            setIsLoading(false)
            return
          }
        }

        // Official login
        if (userType === "official") {
          const authorizedOfficial = mockUsers.authorized_officials.find(
            (official) => official.email === institutionalEmail && official.password === password,
          )

          if (authorizedOfficial) {
            console.log("[v0] Development mode: Official login successful")
            resetLoginAttempts()
            login(
              "official",
              {
                email: authorizedOfficial.email,
                name: authorizedOfficial.name,
                institution: authorizedOfficial.institution,
              },
              "dev_token_official",
            )
            onAuthComplete("official")
            setIsLoading(false)
            return
          } else {
            // Check if email is institutional but not authorized
            if (isInstitutionalEmail(institutionalEmail)) {
              setLoginError("Solo personal autorizado puede acceder al sistema.")
            } else {
              setLoginError("Debes usar un correo institucional (@institucion.gob.pe)")
            }
            incrementLoginAttempts()
            setIsLoading(false)
            return
          }
        }
      }

      // Validate institutional email for officials
      if (userType === "official") {
        if (!isInstitutionalEmail(institutionalEmail)) {
          setLoginError("Debes usar un correo institucional (@institucion.gob.pe)")
          incrementLoginAttempts()
          setIsLoading(false)
          return
        }
      }

      // Validate password strength for officials and admins
      if ((userType === "official" || userType === "admin") && !isStrongPassword(password)) {
        setLoginError("La contraseña debe tener al menos 12 caracteres, mayúsculas, números y símbolos")
        incrementLoginAttempts()
        setIsLoading(false)
        return
      }

      // For admin, go to MFA step (production mode only)
      if (userType === "admin" && !isDevelopmentMode) {
        const otp = generateOtp()
        setGeneratedOtp(otp)
        console.log("[v0] Generated OTP for admin:", otp)
        alert(`Código OTP enviado: ${otp} (en producción se enviaría por email)`)
        setMfaStep("otp")
        setIsLoading(false)
        return
      }

      // Mock successful login
      resetLoginAttempts()
      setCurrentView("onboarding")
      setIsLoading(false)
    }

    const roleConfig = {
      citizen: { color: "blue", name: "Ciudadano", icon: Eye },
      validator: { color: "green", name: "Validador Profesional", icon: UserCheck },
      official: { color: "purple", name: "Funcionario Público", icon: Building },
      admin: { color: "red", name: "Administrador", icon: Shield },
    }

    const config = roleConfig[userType!]
    const Icon = config.icon
    const colorClasses = {
      blue: { bg: "bg-blue-600", hover: "hover:bg-blue-700", border: "border-blue-500", text: "text-blue-600" },
      green: { bg: "bg-green-600", hover: "hover:bg-green-700", border: "border-green-500", text: "text-green-600" },
      purple: {
        bg: "bg-purple-600",
        hover: "hover:bg-purple-700",
        border: "border-purple-500",
        text: "text-purple-600",
      },
      red: { bg: "bg-red-600", hover: "hover:bg-red-700", border: "border-red-500", text: "text-red-600" },
    }

    const colors = colorClasses[config.color]

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
          {isDevelopmentMode && (
            <div className="mb-6 bg-yellow-50 border-2 border-yellow-400 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <span className="text-sm font-bold text-yellow-900">MODO DE PRUEBA ACTIVO</span>
              </div>
              <p className="text-xs text-yellow-800 mt-1">
                {userType === "admin" && "Usa: admin@fractal.gov.pe / Admin1234@Fractal"}
                {userType === "official" && "Usa: juan@mef.gob.pe / Mef2024@Secure"}
              </p>
            </div>
          )}

          <button
            onClick={() => setCurrentView("auth-mode")}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </button>

          <div className="text-center mb-8">
            <div
              className={`w-16 h-16 bg-${config.color}-100 rounded-2xl flex items-center justify-center mx-auto mb-4`}
            >
              <Icon className={`w-8 h-8 text-${config.color}-600`} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Iniciar Sesión</h1>
            <p className="text-gray-600">{config.name}</p>
          </div>

          {userType === "admin" && (
            <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span className="text-sm font-bold text-red-900">ACCESO RESTRINGIDO</span>
              </div>
            </div>
          )}

          {accountLocked && (
            <div className="bg-red-50 border border-red-500 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                <div className="text-sm text-red-800">
                  <div className="font-semibold mb-1">Cuenta Bloqueada</div>
                  <div>
                    Demasiados intentos fallidos. Intenta nuevamente en {formatLockoutTime(lockoutTimeRemaining)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {userType === "admin" && mfaStep === "credentials" && (
            <div>
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                  <Shield className="w-10 h-10 text-red-600 animate-pulse" />
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="text-sm text-red-800 text-center">
                  <div className="font-semibold mb-1">Acceso restringido a personal autorizado</div>
                  <div>Sistema Nacional de Transparencia Fractal</div>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Correo Administrativo</label>
                  <input
                    key="admin-email-input"
                    ref={firstInputRef}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="off"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="admin@fractalledger.gob.pe"
                    disabled={accountLocked || isLoading}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && password) {
                        handleLogin(e as any)
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
                  <input
                    key="admin-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="off"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Contraseña segura (12+ caracteres)"
                    disabled={accountLocked || isLoading}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && email) {
                        handleLogin(e as any)
                      }
                    }}
                  />
                  <p className="text-xs text-gray-500 mt-1">Mínimo 12 caracteres, mayúsculas, números y símbolos</p>
                </div>

                {loginError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm text-red-800">{loginError}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={accountLocked || !email || !password || isLoading}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                    accountLocked || !email || !password || isLoading
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-red-600 text-white hover:bg-red-700"
                  }`}
                >
                  {isLoading
                    ? "Verificando..."
                    : isDevelopmentMode
                      ? "Ingresar (Modo Prueba)"
                      : "Continuar a Verificación"}
                </button>
              </form>
            </div>
          )}

          {userType === "admin" && mfaStep === "otp" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                setIsLoading(true)
                await new Promise((resolve) => setTimeout(resolve, 500))

                if (mfaOtp === generatedOtp) {
                  resetLoginAttempts()
                  login("admin", { email, name: "Administrador Sistema" }, "token_admin")
                  onAuthComplete("admin")
                } else {
                  setLoginError("Código OTP incorrecto")
                  incrementLoginAttempts()
                }
                setIsLoading(false)
              }}
              className="space-y-4"
            >
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-red-600" />
                  <span className="text-sm text-red-800">Código enviado a {email}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Código de Verificación (OTP)</label>
                <input
                  key="admin-otp-input"
                  ref={firstInputRef}
                  type="text"
                  value={mfaOtp}
                  onChange={(e) => setMfaOtp(e.target.value.replace(/\D/g, ""))}
                  autoComplete="off"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-center text-2xl tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                  disabled={isLoading}
                />
              </div>

              {loginError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">{loginError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={mfaOtp.length !== 6 || isLoading}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  mfaOtp.length === 6 && !isLoading
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                {isLoading ? "Verificando..." : "Verificar e Ingresar"}
              </button>

              <button
                type="button"
                onClick={() => setMfaStep("credentials")}
                className="w-full text-sm text-red-600 hover:underline"
                disabled={isLoading}
              >
                Volver
              </button>
            </form>
          )}

          {userType === "official" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Correo Institucional</label>
                <input
                  key="official-email-input"
                  ref={firstInputRef}
                  type="email"
                  value={institutionalEmail}
                  onChange={(e) => setInstitutionalEmail(e.target.value)}
                  autoComplete="off"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="nombre@institucion.gob.pe"
                  disabled={accountLocked || isLoading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && password) {
                      handleLogin(e as any)
                    }
                  }}
                />
                <p className="text-xs text-gray-500 mt-1">Solo correos institucionales (@institucion.gob.pe)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
                <input
                  key="official-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Contraseña segura (12+ caracteres)"
                  disabled={accountLocked || isLoading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && institutionalEmail) {
                      handleLogin(e as any)
                    }
                  }}
                />
                <p className="text-xs text-gray-500 mt-1">Mínimo 12 caracteres, mayúsculas, números y símbolos</p>
              </div>

              {loginError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">{loginError}</p>
                </div>
              )}

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Building className="w-5 h-5 text-purple-600 mt-0.5" />
                  <div className="text-sm text-purple-800">
                    <div className="font-semibold mb-1">Integración SIAF/SEACE</div>
                    <div>Tu acceso será validado con los sistemas gubernamentales</div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={accountLocked || !institutionalEmail || !password || isLoading}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  accountLocked || !institutionalEmail || !password || isLoading
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-purple-600 text-white hover:bg-purple-700"
                }`}
              >
                {isLoading
                  ? "Verificando..."
                  : isDevelopmentMode
                    ? "Ingresar (Modo Prueba)"
                    : "Ingresar con cuenta institucional (SIAF/SEACE)"}
              </button>
            </form>
          )}

          {(userType === "citizen" || userType === "validator") && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {userType === "citizen" ? "DNI" : "Correo Institucional"}
                </label>
                <input
                  key={userType === "citizen" ? "citizen-dni-input" : "validator-email-input"}
                  ref={firstInputRef}
                  type="text"
                  value={userType === "citizen" ? dni : email}
                  onChange={(e) => (userType === "citizen" ? setDni(e.target.value) : setEmail(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={userType === "citizen" ? "Ingresa tu DNI" : "correo@institucion.gob.pe"}
                  disabled={accountLocked || isLoading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && password) {
                      handleLogin(e as any)
                    }
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
                <input
                  key="common-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="off"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ingresa tu contraseña"
                  disabled={accountLocked || isLoading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (userType === "citizen" ? dni : email)) {
                      handleLogin(e as any)
                    }
                  }}
                />
              </div>

              {/* Certificate upload for validators */}
              {userType === "validator" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Certificado Digital</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-green-500 transition-colors cursor-pointer">
                    <input
                      type="file"
                      accept=".p12,.pfx"
                      onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="certificate-upload"
                    />
                    <label htmlFor="certificate-upload" className="cursor-pointer">
                      {certificateFile ? (
                        <div className="flex items-center justify-center space-x-2">
                          <FileCheck className="w-5 h-5 text-green-600" />
                          <span className="text-sm text-gray-700">{certificateFile.name}</span>
                        </div>
                      ) : (
                        <div>
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <span className="text-sm text-gray-600">Subir certificado (.p12 o .pfx)</span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>
              )}

              {loginError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">{loginError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={accountLocked || isLoading}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  accountLocked || isLoading
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : `${colors.bg} ${colors.hover} text-white`
                }`}
              >
                {isLoading ? "Verificando..." : isDevelopmentMode ? "Ingresar (Modo Prueba)" : "Ingresar"}
              </button>

              <div className="text-center">
                <button className={`${colors.text} text-sm hover:underline`} disabled={isLoading}>
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    )
  }

  const RegisterCitizenView = () => {
    const [step, setStep] = useState(() => loadFromLocalStorage("fractal_citizenStep", 1))

    useEffect(() => {
      saveToLocalStorage("fractal_citizenStep", step)
    }, [step])

    const handleNext = (e?: React.FormEvent) => {
      if (e) e.preventDefault()
      setStep(step + 1)
    }

    const handleBack = (e?: React.FormEvent) => {
      if (e) e.preventDefault()
      if (step > 1) {
        setStep(step - 1)
      }
    }

    const handleCancel = () => {
      // Clear all form data
      clearLocalStorage([
        "fractal_citizenStep",
        "fractal_dni",
        "fractal_phone",
        "fractal_otp",
        "fractal_email",
        "fractal_password",
        "fractal_region",
        "fractal_province",
        "fractal_district",
        "fractal_joinCommittee",
        "fractal_committee",
      ])
      setCurrentView("auth-mode")
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handleCancel}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancelar
            </button>
            {step > 1 && (
              <button onClick={handleBack} className="text-sm text-blue-600 hover:underline transition-colors">
                Atrás
              </button>
            )}
          </div>

          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Eye className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Registro Ciudadano</h1>
            <p className="text-gray-600">Paso {step} de 6</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          </div>

          {/* Step 1: DNI Verification */}
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (dni.length === 8) handleNext()
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">DNI</label>
                <input
                  key="citizen-dni-input"
                  ref={firstInputRef}
                  type="text"
                  value={dni}
                  onChange={(e) => setDni(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ingresa tu DNI"
                  maxLength={8}
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <div className="font-semibold mb-1">Verificación con RENIEC</div>
                    <div>Validaremos tu identidad con la base de datos nacional</div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={dni.length !== 8}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  dni.length === 8
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Verificar DNI
              </button>
            </form>
          )}

          {/* Step 2: Phone Verification */}
          {step === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (phone.length === 9) handleNext()
              }}
              className="space-y-4"
            >
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-semibold text-green-800">DNI verificado: Juan Pérez López</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Número de Celular</label>
                <input
                  key="citizen-phone-input"
                  ref={firstInputRef}
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="999 999 999"
                  maxLength={9}
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Phone className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <div className="font-semibold mb-1">Verificación por SMS</div>
                    <div>Te enviaremos un código de 6 dígitos</div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={phone.length !== 9}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  phone.length === 9
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Enviar Código
              </button>
            </form>
          )}

          {/* Step 3: OTP Verification */}
          {step === 3 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (otp.length === 6) handleNext()
              }}
              className="space-y-4"
            >
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Phone className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-blue-800">Código enviado a {phone}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Código de Verificación</label>
                <input
                  key="citizen-otp-input"
                  ref={firstInputRef}
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-2xl tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  // Simulate resending code
                  alert("Código reenviado")
                }}
                className="text-sm text-blue-600 hover:underline"
              >
                Reenviar código
              </button>

              <button
                type="submit"
                disabled={otp.length !== 6}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  otp.length === 6
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Verificar Código
              </button>
            </form>
          )}

          {/* Step 4: Email and Password */}
          {step === 4 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (email && password) handleNext()
              }}
              className="space-y-4"
            >
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-semibold text-green-800">Teléfono verificado correctamente</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Correo Electrónico</label>
                <input
                  key="citizen-email-input"
                  ref={firstInputRef}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="tu@email.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
                <input
                  key="citizen-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Crea una contraseña segura"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Mail className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <div className="font-semibold mb-1">Confirmación por Email</div>
                    <div>Te enviaremos un enlace de verificación</div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={!email || !password}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  email && password
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Continuar
              </button>
            </form>
          )}

          {/* Step 5: Location and Selfie */}
          {step === 5 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (selectedRegion && selectedProvince && selectedDistrict) handleNext()
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Región</label>
                <select
                  value={selectedRegion}
                  onChange={(e) => {
                    setSelectedRegion(e.target.value)
                    setSelectedProvince("")
                    setSelectedDistrict("")
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecciona tu región</option>
                  {Object.keys(peruRegions).map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>

              {selectedRegion && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Provincia</label>
                  <select
                    value={selectedProvince}
                    onChange={(e) => {
                      setSelectedProvince(e.target.value)
                      setSelectedDistrict("")
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecciona tu provincia</option>
                    {Object.keys(peruRegions[selectedRegion as keyof typeof peruRegions]).map((province) => (
                      <option key={province} value={province}>
                        {province}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedProvince && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Distrito</label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecciona tu distrito</option>
                    {peruRegions[selectedRegion as keyof typeof peruRegions][
                      selectedProvince as keyof (typeof peruRegions)[keyof typeof peruRegions]
                    ].map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Selfie con DNI (Opcional)</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setSelfieFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="selfie-upload"
                  />
                  <label htmlFor="selfie-upload" className="cursor-pointer">
                    {selfieFile ? (
                      <div className="flex items-center justify-center space-x-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-gray-700">{selfieFile.name}</span>
                      </div>
                    ) : (
                      <div>
                        <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-sm text-gray-600">Tomar foto o subir imagen</span>
                        <p className="text-xs text-gray-500 mt-1">Mayor seguridad y verificación</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedRegion || !selectedProvince || !selectedDistrict}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  selectedRegion && selectedProvince && selectedDistrict
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Continuar
              </button>
            </form>
          )}

          {/* Step 6: Committee Registration (Optional) */}
          {step === 6 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!joinCommittee || selectedCommittee) {
                  // Clear registration data
                  clearLocalStorage(["fractal_citizenStep"])
                  setCurrentView("onboarding")
                }
              }}
              className="space-y-4"
            >
              <div className="text-center mb-4">
                <UserPlus className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-gray-900 mb-1">¿Unirte a un Comité Ciudadano?</h3>
                <p className="text-sm text-gray-600">Participa activamente en la supervisión de proyectos</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Beneficios de unirte:</h4>
                <ul className="space-y-1 text-sm text-blue-800">
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 mr-2 mt-0.5" />
                    <span>Acceso prioritario a información de proyectos</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 mr-2 mt-0.5" />
                    <span>Participación en validaciones comunitarias</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-4 h-4 mr-2 mt-0.5" />
                    <span>Posibilidad de convertirte en validador</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
                  <input
                    type="radio"
                    name="committee"
                    checked={!joinCommittee}
                    onChange={() => setJoinCommittee(false)}
                    className="mr-3"
                  />
                  <div>
                    <div className="font-semibold text-gray-900">Ahora no</div>
                    <div className="text-sm text-gray-600">Puedes unirte más tarde desde tu perfil</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-blue-200 rounded-lg cursor-pointer hover:border-blue-500 transition-colors">
                  <input
                    type="radio"
                    name="committee"
                    checked={joinCommittee}
                    onChange={() => setJoinCommittee(true)}
                    className="mr-3"
                  />
                  <div>
                    <div className="font-semibold text-gray-900">Sí, quiero unirme</div>
                    <div className="text-sm text-gray-600">Seleccionar comité de mi distrito</div>
                  </div>
                </label>
              </div>

              {joinCommittee && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Comité Ciudadano</label>
                  <select
                    value={selectedCommittee}
                    onChange={(e) => setSelectedCommittee(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecciona un comité</option>
                    <option value="obras-publicas">Comité de Obras Públicas</option>
                    <option value="salud">Comité de Salud</option>
                    <option value="educacion">Comité de Educación</option>
                    <option value="medio-ambiente">Comité de Medio Ambiente</option>
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={joinCommittee && !selectedCommittee}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center ${
                  !joinCommittee || selectedCommittee
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Completar Registro
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>
          )}
        </div>
      </div>
    )
  }

  const RegisterValidatorView = () => {
    const [step, setStep] = useState(() => loadFromLocalStorage("fractal_validatorStep", 1))
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
    const [showTooltip, setShowTooltip] = useState<string | null>(null)
    const [documentType, setDocumentType] = useState(() => loadFromLocalStorage("fractal_documentType", "dni-fisico"))
    const [backupFile, setBackupFile] = useState<File | null>(null) // For "Otro/Independiente" backup document

    useEffect(() => {
      saveToLocalStorage("fractal_validatorStep", step)
    }, [step])

    useEffect(() => {
      saveToLocalStorage("fractal_documentType", documentType)
    }, [documentType])

    const handleNext = (e?: React.FormEvent) => {
      if (e) e.preventDefault()
      setStep(step + 1)
    }

    const handleBack = (e?: React.FormEvent) => {
      if (e) e.preventDefault()
      if (step > 1) {
        setStep(step - 1)
      }
    }

    const handleCancel = () => {
      // Clear all form data
      clearLocalStorage([
        "fractal_validatorStep",
        "fractal_validatorType",
        "fractal_validatorOther",
        "fractal_dni",
        "fractal_documentType",
        "fractal_colegiatura",
        "fractal_institution",
        "fractal_email",
        "fractal_phone",
        "fractal_password",
      ])
      setCurrentView("auth-mode")
    }

    const requiresProfessionalCredentials = () => {
      return validatorType !== "community" && validatorType !== "other"
    }

    const validateDni = (value: string) => {
      if (value.length === 0) {
        setFieldErrors((prev) => ({ ...prev, dni: "El DNI es obligatorio." }))
      } else if (value.length < 8) {
        setFieldErrors((prev) => ({ ...prev, dni: "El DNI debe tener 8 dígitos válidos." }))
      } else if (value.length === 8) {
        setFieldErrors((prev) => ({ ...prev, dni: "" }))
      }
    }

    const validateColegiatura = (value: string) => {
      if (value.trim().length === 0 && requiresProfessionalCredentials()) {
        setFieldErrors((prev) => ({ ...prev, colegiatura: "El número de colegiatura es obligatorio." }))
      } else {
        setFieldErrors((prev) => ({ ...prev, colegiatura: "" }))
      }
    }

    const validateInstitution = (value: string) => {
      if (value.trim().length === 0 && requiresProfessionalCredentials()) {
        setFieldErrors((prev) => ({ ...prev, institution: "La institución es obligatoria." }))
      } else {
        setFieldErrors((prev) => ({ ...prev, institution: "" }))
      }
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handleCancel}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancelar
            </button>
            {step > 1 && (
              <button onClick={handleBack} className="text-sm text-green-600 hover:underline transition-colors">
                Atrás
              </button>
            )}
          </div>

          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Registro de Validador Profesional</h1>
            <p className="text-gray-600">Paso {step} de 3</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>

          {/* Step 1: Validator Type Selection - Simplified to 3 groups */}
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (validatorType && (validatorType !== "other" || validatorOtherField)) handleNext()
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Tipo de Validador Profesional</label>
                <div className="space-y-2">
                  <div className="relative group">
                    <label className="flex items-start p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-500 transition-colors">
                      <input
                        type="radio"
                        name="validatorType"
                        value="technical"
                        checked={validatorType === "technical"}
                        onChange={(e) => setValidatorType(e.target.value)}
                        className="mt-1 mr-3"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">Técnico / Ingeniero</div>
                        <div className="text-xs text-gray-600">
                          Proyectos de construcción, infraestructura y obras civiles
                        </div>
                      </div>
                    </label>
                    <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                      Ingenieros civiles, arquitectos y especialistas en infraestructura
                    </div>
                  </div>

                  <div className="relative group">
                    <label className="flex items-start p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-500 transition-colors">
                      <input
                        type="radio"
                        name="validatorType"
                        value="financial"
                        checked={validatorType === "financial"}
                        onChange={(e) => setValidatorType(e.target.value)}
                        className="mt-1 mr-3"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">Financiero / Contable</div>
                        <div className="text-xs text-gray-600">
                          Auditorías financieras, presupuestos y análisis de costos
                        </div>
                      </div>
                    </label>
                    <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                      Contadores públicos, auditores y analistas financieros
                    </div>
                  </div>

                  <div className="relative group">
                    <label className="flex items-start p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-500 transition-colors">
                      <input
                        type="radio"
                        name="validatorType"
                        value="environmental"
                        checked={validatorType === "environmental"}
                        onChange={(e) => setValidatorType(e.target.value)}
                        className="mt-1 mr-3"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">Ambiental / Comunitario / Salud</div>
                        <div className="text-xs text-gray-600">
                          Gestión ambiental, salud pública y participación ciudadana
                        </div>
                      </div>
                    </label>
                    <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap z-10">
                      Profesionales de salud, expertos ambientales y líderes comunitarios
                    </div>
                  </div>

                  <label className="flex items-start p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-500 transition-colors">
                    <input
                      type="radio"
                      name="validatorType"
                      value="other"
                      checked={validatorType === "other"}
                      onChange={(e) => setValidatorType(e.target.value)}
                      className="mt-1 mr-3"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">Otro / Independiente</div>
                      <div className="text-xs text-gray-600 mb-2">Describe tu campo profesional verificable</div>
                      {validatorType === "other" && (
                        <input
                          type="text"
                          value={validatorOtherField}
                          onChange={(e) => setValidatorOtherField(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                          placeholder="Ej: Abogado, Economista, Especialista en Educación"
                          autoFocus
                        />
                      )}
                    </div>
                  </label>
                </div>
              </div>

              {validatorType === "other" && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <div className="font-semibold mb-1">Verificación adicional requerida</div>
                      <div>
                        Por tu seguridad, verificaremos que la identidad y profesión declaradas coincidan con tus datos
                        reales.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!validatorType || (validatorType === "other" && !validatorOtherField)}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  validatorType && (validatorType !== "other" || validatorOtherField)
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Continuar
              </button>
            </form>
          )}

          {/* Step 2: Professional Credentials with RENIEC verification */}
          {step === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                // Basic validation checks before proceeding
                validateDni(dni)
                validateColegiatura(colegiatura)
                validateInstitution(institution)

                const requiresCredentials = validatorType !== "community" && validatorType !== "other"
                let isValid = true

                if (dni.length !== 8) {
                  isValid = false
                }

                if (requiresCredentials) {
                  if (!colegiatura.trim() || !institution.trim() || !credentialFile) {
                    isValid = false
                  }
                } else if (validatorType === "other") {
                  // For "other", backup file is required
                  if (!backupFile) {
                    isValid = false
                  }
                }

                if (isValid) {
                  handleNext()
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  DNI
                  <span className="text-green-600 ml-1">*</span>
                </label>
                <input
                  key="validator-dni-input"
                  ref={firstInputRef}
                  type="text"
                  value={dni}
                  onChange={(e) => setDni(e.target.value.replace(/\D/g, ""))}
                  onBlur={(e) => validateDni(e.target.value)}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent ${
                    fieldErrors.dni ? "border-red-600 focus:ring-red-600" : "border-gray-300 focus:ring-green-500"
                  }`}
                  placeholder="Ingresa tu DNI físico o electrónico"
                  maxLength={8}
                  aria-label="Número de DNI"
                />
                {fieldErrors.dni && <p className="text-red-600 text-xs mt-1">{fieldErrors.dni}</p>}
                {!fieldErrors.dni && dni.length === 8 && <p className="text-green-600 text-xs mt-1">✓ DNI válido</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Documento
                  <span className="text-green-600 ml-1">*</span>
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  aria-label="Tipo de documento de identidad"
                >
                  <option value="dni-fisico">DNI Físico</option>
                  <option value="dni-electronico">DNI Electrónico (DNIe)</option>
                  <option value="carnet-extranjeria">Carné de Extranjería</option>
                </select>
              </div>

              {requiresProfessionalCredentials() && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Número de Colegiatura
                      <span className="text-green-600 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={colegiatura}
                      onChange={(e) => setColegiatura(e.target.value)}
                      onBlur={(e) => validateColegiatura(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent ${
                        fieldErrors.colegiatura
                          ? "border-red-600 focus:ring-red-600"
                          : "border-gray-300 focus:ring-green-500"
                      }`}
                      placeholder="CIP, CPC, CMP, etc."
                      aria-label="Número de colegiatura profesional"
                    />
                    {fieldErrors.colegiatura && <p className="text-red-600 text-xs mt-1">{fieldErrors.colegiatura}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Institución / Colegio Profesional
                      <span className="text-green-600 ml-1">*</span>
                    </label>
                    <input
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      onBlur={(e) => validateInstitution(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent ${
                        fieldErrors.institution
                          ? "border-red-600 focus:ring-red-600"
                          : "border-gray-300 focus:ring-green-500"
                      }`}
                      placeholder="Ej: Colegio de Ingenieros del Perú"
                      aria-label="Institución o colegio profesional"
                    />
                    {fieldErrors.institution && <p className="text-red-600 text-xs mt-1">{fieldErrors.institution}</p>}
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {requiresProfessionalCredentials()
                    ? "Credenciales Profesionales"
                    : validatorType === "other"
                      ? "Documento de Respaldo"
                      : "Credenciales (Opcional)"}
                  <span className="text-green-600 ml-1">
                    {requiresProfessionalCredentials() || validatorType === "other" ? "*" : ""}
                  </span>
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-green-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null
                      if (validatorType === "other") {
                        setBackupFile(file)
                      } else {
                        setCredentialFile(file)
                      }
                      if (file) {
                        setFieldErrors((prev) => ({ ...prev, credentialFile: "" }))
                      }
                    }}
                    className="hidden"
                    id="credential-upload"
                    aria-label="Subir archivo de credenciales"
                  />
                  <label htmlFor="credential-upload" className="cursor-pointer">
                    {(validatorType === "other" ? backupFile : credentialFile) ? (
                      <div className="flex items-center justify-center space-x-2">
                        <FileCheck className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-gray-700">
                          {(validatorType === "other" ? backupFile : credentialFile)?.name}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-sm text-gray-600">
                          {validatorType === "other"
                            ? "Sube constancia, carta laboral o recomendación"
                            : "Sube tu título, licencia o constancia profesional"}
                        </span>
                        <p className="text-xs text-gray-500 mt-1">PDF, JPG o PNG (máx. 5MB)</p>
                      </div>
                    )}
                  </label>
                </div>
                {requiresProfessionalCredentials() && !credentialFile && (
                  <p className="text-red-600 text-xs mt-1">Por favor, sube un archivo de credenciales.</p>
                )}
                {validatorType === "other" && !backupFile && (
                  <p className="text-red-600 text-xs mt-1">Por favor, adjunta un documento de respaldo.</p>
                )}
              </div>

              {validatorType === "other" ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <Clock className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div className="text-sm text-yellow-800">
                      <div className="font-semibold mb-1">Validación manual por equipo institucional</div>
                      <div>
                        Tiempo estimado: 24–48 horas. Recibirás una notificación cuando se complete la revisión.
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                    <div className="text-sm text-green-800">
                      <div className="font-semibold mb-1">Verificación Automática</div>
                      <div>
                        Verificaremos tu identidad con RENIEC y bases profesionales. No almacenamos tu documento, solo
                        validamos la autenticidad.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  dni.length !== 8 ||
                  (requiresProfessionalCredentials() &&
                    (!colegiatura.trim() || !institution.trim() || !credentialFile)) ||
                  (validatorType === "other" && !backupFile)
                }
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                  dni.length === 8 &&
                  (!requiresProfessionalCredentials() ||
                    (colegiatura.trim() && institution.trim() && credentialFile)) &&
                  (validatorType !== "other" || backupFile)
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                {validatorType === "other" ? "Enviar para revisión manual" : "Verificar Credenciales"}
              </button>
            </form>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Resumen de Registro</h3>
                <p className="text-sm text-gray-600">Verifica tus datos antes de enviar</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-sm text-gray-600">Tipo de Validador:</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {validatorType === "technical"
                      ? "Técnico / Ingeniero"
                      : validatorType === "financial"
                        ? "Financiero / Contable"
                        : validatorType === "environmental"
                          ? "Ambiental / Comunitario / Salud"
                          : validatorType === "other" && validatorOtherField
                            ? validatorOtherField
                            : "No especificado"}
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-sm text-gray-600">DNI:</span>
                  <span className="text-sm font-semibold text-gray-900">{dni}</span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-sm text-gray-600">Tipo de Documento:</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {documentType === "dni-fisico"
                      ? "DNI Físico"
                      : documentType === "dni-electronico"
                        ? "DNI Electrónico"
                        : "Carné de Extranjería"}
                  </span>
                </div>
                {requiresProfessionalCredentials() && (
                  <>
                    <div className="flex justify-between items-start">
                      <span className="text-sm text-gray-600">Colegiatura:</span>
                      <span className="text-sm font-semibold text-gray-900">{colegiatura}</span>
                    </div>
                    <div className="flex justify-between items-start">
                      <span className="text-sm text-gray-600">Institución:</span>
                      <span className="text-sm font-semibold text-gray-900">{institution}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between items-start">
                  <span className="text-sm text-gray-600">Archivos:</span>
                  <span className="text-sm font-semibold text-green-600">✓ Cargados</span>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                  <div className="text-sm text-green-800">
                    <div className="font-semibold mb-1">Verificación en proceso</div>
                    <div>
                      Tus credenciales están siendo verificadas por Fractal Ledger y RENIEC. Recibirás una notificación
                      cuando tu cuenta esté activa.
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  clearLocalStorage([
                    "fractal_validatorStep",
                    "fractal_validatorType",
                    "fractal_validatorOther",
                    "fractal_dni",
                    "fractal_documentType",
                    "fractal_colegiatura",
                    "fractal_institution",
                  ])
                  setCurrentView("onboarding")
                }}
                className="w-full py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-all flex items-center justify-center"
              >
                Finalizar registro
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  const OnboardingView = () => {
    const onboardingConfig = {
      citizen: {
        title: "Bienvenido Ciudadano",
        steps: [
          {
            icon: Shield,
            text: "Identidad verificada con RENIEC",
            info: "Tu identidad ha sido verificada con la base de datos nacional RENIEC para garantizar la seguridad del sistema.",
          },
          {
            icon: MapPin,
            text: `Ubicación: ${selectedRegion || "Lima"} - ${selectedProvince || "Lima Metropolitana"} - ${selectedDistrict || "Lima Cercado"}`,
            info: "Recibirás notificaciones sobre proyectos y alertas específicas de tu ubicación.",
          },
          {
            icon: Eye,
            text: "Acceso a proyectos de tu zona",
            info: "Puedes consultar todos los proyectos públicos en tu distrito con información detallada de presupuesto y avance.",
          },
          {
            icon: Bell,
            text: "Alertas activadas para tu distrito",
            info: "Te notificaremos sobre nuevos proyectos, irregularidades detectadas y oportunidades de participación.",
          },
          {
            icon: UserPlus,
            text: joinCommittee ? "Unido a comité ciudadano" : "Validaciones básicas habilitadas",
            info: joinCommittee
              ? "Formas parte de un comité ciudadano con acceso prioritario a información y validaciones comunitarias."
              : "Puedes participar en validaciones básicas de proyectos y reportar irregularidades.",
          },
        ],
        color: "blue",
      },
      validator: {
        title: "Validador Certificado",
        steps: [
          {
            icon: FileCheck,
            text: "Credenciales profesionales verificadas",
            info: "Tus credenciales han sido verificadas con el registro profesional correspondiente.",
          },
          {
            icon: BookOpen,
            text: "Capacitación completada",
            info: "Has completado exitosamente todos los módulos de capacitación del sistema Fractal Ledger.",
          },
          {
            icon: Award,
            text: "Certificación aprobada",
            info: "Has aprobado el examen de certificación con el puntaje requerido.",
          },
          {
            icon: Briefcase,
            text:
              "Tipo: " +
              (validatorType === "other"
                ? validatorOtherField
                : validatorType === "technical"
                  ? "Ingeniero Civil"
                  : validatorType === "financial"
                    ? "Contador Público"
                    : validatorType === "environmental"
                      ? "Experto Ambiental / Comunitario / Salud"
                      : "No especificado"),
            info: "Tu perfil profesional determina los tipos de proyectos que puedes validar.",
          },
          {
            icon: TrendingUp,
            text: "Listo para validar proyectos",
            info: "Puedes comenzar a validar proyectos asignados según tu especialidad profesional.",
          },
        ],
        color: "green",
      },
      official: {
        title: "Acceso Funcionario Público",
        steps: [
          {
            icon: Building,
            text: "Integración con SIAF/SEACE completada",
            info: "Tu cuenta está integrada con los sistemas gubernamentales SIAF y SEACE.",
          },
          {
            icon: Shield,
            text: "Permisos por sector configurados",
            info: "Tienes permisos específicos según tu sector y nivel de responsabilidad.",
          },
          {
            icon: Users,
            text: "Acceso a proyectos asignados",
            info: "Puedes gestionar y supervisar los proyectos bajo tu jurisdicción.",
          },
          {
            icon: FileText,
            text: "Coordinación interministerial activa",
            info: "Acceso a herramientas de coordinación con otras entidades gubernamentales.",
          },
          {
            icon: Settings,
            text: "Estructura de reportes configurada",
            info: "Sistema de reportes y métricas configurado según tu rol institucional.",
          },
        ],
        color: "purple",
      },
      admin: {
        title: "Panel Administrativo",
        steps: [
          {
            icon: Settings,
            text: "Configuración del sistema",
            info: "Acceso completo a la configuración de reglas, alertas e integraciones del sistema.",
          },
          {
            icon: Users,
            text: "Gestión de usuarios y roles",
            info: "Puedes administrar usuarios, verificar identidades y asignar roles y permisos.",
          },
          {
            icon: Shield,
            text: "Protocolos de seguridad",
            info: "Monitoreo de eventos de seguridad y gestión de certificados digitales.",
          },
          {
            icon: AlertTriangle,
            text: "Monitor de alertas críticas",
            info: "Panel de control para alertas críticas del sistema y respuesta a incidentes.",
          },
          {
            icon: FileCheck,
            text: "Auditoría y trazabilidad",
            info: "Acceso completo a logs de auditoría y trazabilidad de todas las operaciones.",
          },
        ],
        color: "red",
      },
    }

    const config = onboardingConfig[userType!]
    const colorClasses = {
      blue: { bg: "bg-blue-600", hover: "hover:bg-blue-700" },
      green: { bg: "bg-green-600", hover: "hover:bg-green-700" },
      purple: { bg: "bg-purple-600", hover: "hover:bg-purple-700" },
      red: { bg: "bg-red-600", hover: "hover:bg-red-700" },
    }

    const colors = colorClasses[config.color]

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className={`w-16 h-16 ${colors.bg} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <CheckCircle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{config.title}</h1>
            <p className="text-gray-600">Tu configuración está completa</p>
          </div>

          <div className="space-y-3 mb-8">
            {config.steps.map((step, index) => (
              <button
                key={index}
                onClick={() => showInfo(step.text, step.info)}
                className="w-full flex items-center p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
              >
                <div
                  className={`w-10 h-10 ${colors.bg} rounded-full flex items-center justify-center mr-4 flex-shrink-0`}
                >
                  <step.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-gray-700 text-sm flex-1">{step.text}</span>
                <Eye className="w-4 h-4 text-gray-400" />
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              // Clear all registration data
              clearLocalStorage([
                "fractal_currentView",
                "fractal_authMode",
                "fractal_userType",
                "fractal_dni",
                "fractal_email",
                "fractal_password",
                "fractal_phone",
                "fractal_otp",
                "fractal_region",
                "fractal_province",
                "fractal_district",
                "fractal_validatorType",
                "fractal_validatorOther",
                "fractal_colegiatura",
                "fractal_institution",
                "fractal_joinCommittee",
                "fractal_committee",
                "fractal_citizenStep",
                "fractal_validatorStep",
                "fractal_documentType", // Added for clearing validator's document type
              ])
              onAuthComplete(userType!, userType === "citizen")
            }}
            className={`w-full py-3 px-4 ${colors.bg} ${colors.hover} text-white rounded-lg transition-all flex items-center justify-center font-medium`}
          >
            Acceder al Sistema
            <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </div>

        {showInfoModal && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowInfoModal(false)}
          >
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">{modalContent.title}</h3>
                <button
                  onClick={() => setShowInfoModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-gray-600 text-sm mb-6">{modalContent.description}</p>
              <button
                onClick={() => setShowInfoModal(false)}
                className={`w-full py-2 px-4 ${colors.bg} ${colors.hover} text-white rounded-lg font-medium transition-all`}
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  switch (currentView) {
    case "auth-mode":
      return <AuthModeView />
    case "login":
      return <LoginView />
    case "register-citizen":
      return <RegisterCitizenView />
    case "register-validator":
      return <RegisterValidatorView />
    case "onboarding":
      return <OnboardingView />
    default:
      return <LandingView />
  }
}

export default AuthAndRolesSystem
