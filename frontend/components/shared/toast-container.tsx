"use client"

import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from "lucide-react"
import type { Toast } from "@/hooks/useToast"

interface ToastContainerProps {
  toasts: Toast[]
  onRemove: (id: string) => void
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[300px] max-w-[400px] animate-in slide-in-from-right ${
            toast.type === "success"
              ? "bg-[#00A884] text-white"
              : toast.type === "error"
                ? "bg-[#C1121F] text-white"
                : toast.type === "warning"
                  ? "bg-[#FFC107] text-[#374151]"
                  : "bg-[#1C1C84] text-white"
          }`}
        >
          {toast.type === "success" && <CheckCircle className="h-5 w-5 flex-shrink-0" />}
          {toast.type === "error" && <AlertCircle className="h-5 w-5 flex-shrink-0" />}
          {toast.type === "warning" && <AlertTriangle className="h-5 w-5 flex-shrink-0" />}
          {toast.type === "info" && <Info className="h-5 w-5 flex-shrink-0" />}

          <p className="flex-1 text-sm font-medium">{toast.message}</p>

          <button
            onClick={() => onRemove(toast.id)}
            className="flex-shrink-0 hover:opacity-70 transition-opacity"
            aria-label="Cerrar notificación"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
