"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface AuthState {
  isAuthenticated: boolean
  role: "citizen" | "validator" | "official" | "admin" | null
  token?: string
  step?: number
  userData?: {
    dni?: string
    email?: string
    name?: string
    institution?: string
    validatorType?: string
    region?: string
    province?: string
    district?: string
  }
  loginAttempts?: number
  lastLoginAttempt?: number
  isLocked?: boolean
}

interface AuthContextType {
  authState: AuthState
  login: (role: "citizen" | "validator" | "official" | "admin", userData: any, token?: string) => void
  logout: () => void
  updateStep: (step: number) => void
  incrementLoginAttempts: () => void
  resetLoginAttempts: () => void
  isAccountLocked: () => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const LOCK_DURATION = 15 * 60 * 1000 // 15 minutes
const MAX_LOGIN_ATTEMPTS = 5

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("fractal_auth_state")
      if (saved) {
        return JSON.parse(saved)
      }
    }
    return {
      isAuthenticated: true,
      role: "official",
      loginAttempts: 0,
      isLocked: false,
      userData: {
        name: "Funcionario Público - Ministerio de Educación",
        email: "demo@fractal.pe",
        institution: "Minedu",
      },
    }
  })

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("fractal_auth_state", JSON.stringify(authState))
    }
  }, [authState])

  const login = (role: "citizen" | "validator" | "official" | "admin", userData: any, token?: string) => {
    // Log audit event
    logAuditEvent("login_success", role, userData.email || userData.dni)

    setAuthState({
      isAuthenticated: true,
      role,
      token: token || `token_${Date.now()}`,
      userData,
      loginAttempts: 0,
      isLocked: false,
    })
  }

  const logout = () => {
    // Log audit event
    if (authState.userData) {
      logAuditEvent("logout", authState.role!, authState.userData.email || authState.userData.dni || "")
    }

    setAuthState({
      isAuthenticated: false,
      role: null,
      loginAttempts: 0,
      isLocked: false,
    })

    // Clear all localStorage
    if (typeof window !== "undefined") {
      const keysToKeep = ["fractal_auth_state"]
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("fractal_") && !keysToKeep.includes(key)) {
          localStorage.removeItem(key)
        }
      })
    }
  }

  const updateStep = (step: number) => {
    setAuthState((prev) => ({ ...prev, step }))
  }

  const incrementLoginAttempts = () => {
    setAuthState((prev) => {
      const newAttempts = (prev.loginAttempts || 0) + 1
      const isLocked = newAttempts >= MAX_LOGIN_ATTEMPTS

      // Log audit event
      logAuditEvent("login_failed", prev.role || "unknown", "")

      return {
        ...prev,
        loginAttempts: newAttempts,
        lastLoginAttempt: Date.now(),
        isLocked,
      }
    })
  }

  const resetLoginAttempts = () => {
    setAuthState((prev) => ({
      ...prev,
      loginAttempts: 0,
      isLocked: false,
    }))
  }

  const isAccountLocked = (): boolean => {
    if (!authState.isLocked) return false

    // Check if lock duration has passed
    if (authState.lastLoginAttempt) {
      const timeSinceLock = Date.now() - authState.lastLoginAttempt
      if (timeSinceLock > LOCK_DURATION) {
        resetLoginAttempts()
        return false
      }
    }

    return true
  }

  const logAuditEvent = (event: string, role: string, identifier: string) => {
    const auditLog = {
      event,
      role,
      identifier,
      timestamp: new Date().toISOString(),
      ip: "192.168.1.1", // Mock IP - in production, get from server
      userAgent: typeof window !== "undefined" ? window.navigator.userAgent : "",
    }

    console.log("[v0] Audit Log:", auditLog)

    // In production, send to /api/audit/login endpoint
    // fetch('/api/audit/login', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(auditLog)
    // })

    // Store in localStorage for demo purposes
    if (typeof window !== "undefined") {
      const logs = JSON.parse(localStorage.getItem("fractal_audit_logs") || "[]")
      logs.push(auditLog)
      // Keep only last 100 logs
      if (logs.length > 100) logs.shift()
      localStorage.setItem("fractal_audit_logs", JSON.stringify(logs))
    }
  }

  return (
    <AuthContext.Provider
      value={{
        authState,
        login,
        logout,
        updateStep,
        incrementLoginAttempts,
        resetLoginAttempts,
        isAccountLocked,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
