"use client"

import type { ReactNode } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"

interface FractalCardProps {
  title: string
  subtitle?: string
  icon?: ReactNode
  status?: "validado" | "pendiente" | "bloqueado" | "en validación"
  isExpandable?: boolean
  isExpanded?: boolean
  onToggle?: () => void
  children?: ReactNode
  className?: string
}

export default function FractalCard({
  title,
  subtitle,
  icon,
  status,
  isExpandable = false,
  isExpanded = false,
  onToggle,
  children,
  className = "",
}: FractalCardProps) {
  const statusColors = {
    validado: "bg-green-100 text-[#10B981]",
    pendiente: "bg-yellow-100 text-[#FACC15]",
    bloqueado: "bg-red-100 text-[#DC2626]",
    "en validación": "bg-blue-100 text-[#4C1D95]",
  }

  return (
    <div className={`border border-gray-200 rounded-xl overflow-hidden ${className}`}>
      <div
        className={`bg-gray-50 p-4 flex items-center justify-between ${isExpandable ? "cursor-pointer hover:bg-gray-100" : ""} transition-colors`}
        onClick={isExpandable ? onToggle : undefined}
      >
        <div className="flex items-center gap-3">
          {isExpandable &&
            (isExpanded ? (
              <ChevronDown className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-600" />
            ))}
          {icon && <div className="text-[#4C1D95]">{icon}</div>}
          <div>
            <p className="font-semibold text-[#374151]">{title}</p>
            {subtitle && <p className="text-xs text-gray-600">{subtitle}</p>}
          </div>
        </div>
        {status && <span className={`px-2 py-1 rounded text-xs font-semibold ${statusColors[status]}`}>{status}</span>}
      </div>
      {(!isExpandable || isExpanded) && children && <div className="p-4">{children}</div>}
    </div>
  )
}
