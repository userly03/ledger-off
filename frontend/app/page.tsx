"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import AuthAndRolesSystem from "@/components/auth-and-roles-system"
import CitizenApp from "@/components/citizen-app"
import ValidatorDashboard from "@/components/validators/validator-dashboard"
import PublicOfficialDashboard from "@/components/dashboard/public-official-dashboard"
import NationalAuditorDashboard from "@/components/audit/national-auditor-dashboard"

export default function FractalLedgerDashboard() {
  const { authState, login, logout } = useAuth()
  const [lastActivity, setLastActivity] = useState(Date.now())
  const INACTIVITY_TIMEOUT = 10 * 60 * 1000 // 10 minutes

  const handleAuthComplete = (role: "citizen" | "validator" | "official" | "admin") => {
    const userData = {
      role,
    }
    login(role, userData)
  }

  const handleLogout = () => {
    logout()
  }

  useEffect(() => {
    if (authState.role === "admin") {
      const checkInactivity = () => {
        const now = Date.now()
        if (now - lastActivity > INACTIVITY_TIMEOUT) {
          alert("Sesión cerrada por inactividad (10 minutos)")
          handleLogout()
        }
      }

      const interval = setInterval(checkInactivity, 60000) // Check every minute

      const resetActivity = () => setLastActivity(Date.now())
      window.addEventListener("mousemove", resetActivity)
      window.addEventListener("keydown", resetActivity)
      window.addEventListener("click", resetActivity)

      return () => {
        clearInterval(interval)
        window.removeEventListener("mousemove", resetActivity)
        window.removeEventListener("keydown", resetActivity)
        window.removeEventListener("click", resetActivity)
      }
    }
  }, [authState.role, lastActivity])

  if (!authState.isAuthenticated) {
    return <AuthAndRolesSystem onAuthComplete={handleAuthComplete} />
  }

  if (authState.role === "citizen") {
    return <CitizenApp />
  }

  if (authState.role === "validator") {
    return (
      <div className="min-h-screen bg-white">
        <ValidatorDashboard />
      </div>
    )
  }

  if (authState.role === "official") {
    return <PublicOfficialDashboard />
  }

  if (authState.role === "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
        <NationalAuditorDashboard />
      </div>
    )
  }

  return null
}
