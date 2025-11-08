"use client"

import { AlertTriangle, CheckCircle, AlertCircle } from "lucide-react"

interface CuadresSummaryProps {
  physicalProgress: number
  financialProgress: number
}

export default function CuadresSummary({ physicalProgress, financialProgress }: CuadresSummaryProps) {
  const difference = Math.abs(physicalProgress - financialProgress)

  let status: "ok" | "warning" | "critical" = "ok"
  let statusColor = "text-[#00A884]"
  let bgColor = "bg-green-50"
  let borderColor = "border-green-200"
  let icon = <CheckCircle className="w-6 h-6" />

  if (difference > 15) {
    status = "critical"
    statusColor = "text-[#C1121F]"
    bgColor = "bg-red-50"
    borderColor = "border-red-200"
    icon = <AlertTriangle className="w-6 h-6" />
  } else if (difference > 5) {
    status = "warning"
    statusColor = "text-[#FFC107]"
    bgColor = "bg-yellow-50"
    borderColor = "border-yellow-200"
    icon = <AlertCircle className="w-6 h-6" />
  }

  return (
    <div className={`${bgColor} border-2 ${borderColor} rounded-xl p-4`}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-gray-800 flex items-center gap-2">
          <span className={statusColor}>{icon}</span>
          Cuadres Automáticos
        </h4>
        <span className={`${statusColor} font-bold text-sm`}>
          {status === "ok" && "✅ Normal"}
          {status === "warning" && "⚠️ Alerta"}
          {status === "critical" && "🔴 Crítico"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-3">
        <div>
          <p className="text-xs text-gray-600 mb-1">Avance Físico</p>
          <p className="text-2xl font-bold text-[#6B21A8]">{physicalProgress}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-600 mb-1">Avance Financiero</p>
          <p className="text-2xl font-bold text-[#6B21A8]">{financialProgress}%</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Diferencia:</span>
          <span className={`font-bold ${statusColor}`}>{difference.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full ${
              status === "ok" ? "bg-[#00A884]" : status === "warning" ? "bg-[#FFC107]" : "bg-[#C1121F]"
            }`}
            style={{ width: `${Math.min(100, (difference / 20) * 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-600">
          {status === "ok" && "Diferencia dentro del rango aceptable (±5%)"}
          {status === "warning" && "Diferencia moderada (5-15%). Requiere atención"}
          {status === "critical" && "Diferencia crítica (>15%). Requiere acción inmediata"}
        </p>
      </div>
    </div>
  )
}
