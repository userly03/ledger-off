"use client"

import { useEffect, useState } from "react"
import { loadAuditTrail, type AuditEntry } from "@/lib/services/fractalSync"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

export function FractalAuditTrail() {
  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>([])
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    setAuditTrail(loadAuditTrail())

    const handleAuditUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<AuditEntry>
      setAuditTrail((prev) => [customEvent.detail, ...prev])
    }

    window.addEventListener("fractal:auditUpdated", handleAuditUpdate)
    return () => window.removeEventListener("fractal:auditUpdated", handleAuditUpdate)
  }, [])

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "official":
        return "bg-purple-100 text-purple-700"
      case "validator":
        return "bg-green-100 text-green-700"
      case "admin":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getActionColor = (action: string) => {
    if (action.includes("Aprobó") || action.includes("Validó")) return "text-green-600"
    if (action.includes("Rechazó") || action.includes("Bloqueó")) return "text-red-600"
    if (action.includes("Observó")) return "text-yellow-600"
    return "text-blue-600"
  }

  return (
    <Card className="border-gray-200">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-700">📜 Registro Fractal de Validaciones</span>
          <Badge variant="secondary" className="text-xs">
            {auditTrail.length} entradas
          </Badge>
        </div>
        <span className="text-gray-400">{isExpanded ? "▼" : "▶"}</span>
      </div>

      {isExpanded && (
        <ScrollArea className="h-96 border-t border-gray-200">
          <div className="p-4 space-y-3">
            {auditTrail.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">No hay registros de auditoría</p>
            ) : (
              auditTrail.map((entry) => (
                <div
                  key={entry.id}
                  className="flex gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-shrink-0 w-1 bg-purple-500 rounded-full" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={`text-xs ${getRoleBadgeColor(entry.userRole)}`}>
                        {entry.userRole === "official"
                          ? "Funcionario"
                          : entry.userRole === "validator"
                            ? "Validador"
                            : entry.userRole === "admin"
                              ? "Admin"
                              : "Ciudadano"}
                      </Badge>
                      <span className="text-xs text-gray-500">{new Date(entry.timestamp).toLocaleString("es-PE")}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 mb-1">{entry.userName}</p>
                    <p className={`text-sm ${getActionColor(entry.action)}`}>{entry.action}</p>
                    {entry.details && <p className="text-xs text-gray-600 mt-1">{entry.details}</p>}
                    <p className="text-xs text-gray-400 mt-1 font-mono truncate">Hash: {entry.hash.slice(0, 20)}...</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      )}
    </Card>
  )
}

export default FractalAuditTrail
