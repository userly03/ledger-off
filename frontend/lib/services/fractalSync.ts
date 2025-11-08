import type { FractalData } from "@/lib/mocks/fractalData"
import { initialFractalData } from "@/lib/mocks/fractalData"

const STORAGE_KEY = "fractal_ledger_state"
const AUDIT_KEY = "fractal_audit_trail"

export const FRACTAL_SYNC_EVENT = "fractal:stateUpdated"

export interface AuditEntry {
  id: string
  timestamp: string
  userRole: "official" | "validator" | "admin" | "citizen"
  userName: string
  action: string
  entityType: "project" | "item" | "evidence" | "validation"
  entityId: string
  hash: string
  details?: string
}

export function loadFractalData(): FractalData {
  if (typeof window === "undefined") return initialFractalData

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return { ...initialFractalData, ...parsed }
    }
  } catch (error) {
    console.error("[v0] Error loading Fractal data:", error)
  }

  return initialFractalData
}

let saveTimeout: NodeJS.Timeout | null = null

export function saveFractalData(data: FractalData): void {
  if (typeof window === "undefined") return

  if (saveTimeout) clearTimeout(saveTimeout)

  saveTimeout = setTimeout(() => {
    try {
      const updated = { ...data, lastSync: new Date().toISOString() }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

      window.dispatchEvent(new CustomEvent(FRACTAL_SYNC_EVENT, { detail: updated }))
    } catch (error) {
      console.error("[v0] Error saving Fractal data:", error)
    }
  }, 1500) // Debounce 1.5 seconds
}

export function loadAuditTrail(): AuditEntry[] {
  if (typeof window === "undefined") return []

  try {
    const stored = localStorage.getItem(AUDIT_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error("[v0] Error loading audit trail:", error)
  }

  return []
}

export function addAuditEntry(entry: Omit<AuditEntry, "id" | "timestamp" | "hash">): void {
  if (typeof window === "undefined") return

  try {
    const trail = loadAuditTrail()
    const newEntry: AuditEntry = {
      ...entry,
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      hash: generateMockHash(),
    }
    trail.unshift(newEntry) // Add to beginning

    // Keep only last 1000 entries
    if (trail.length > 1000) trail.splice(1000)

    localStorage.setItem(AUDIT_KEY, JSON.stringify(trail))

    // Broadcast audit update
    window.dispatchEvent(new CustomEvent("fractal:auditUpdated", { detail: newEntry }))
  } catch (error) {
    console.error("[v0] Error adding audit entry:", error)
  }
}

function generateMockHash(): string {
  return `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`
}

export function triggerManualSync(): FractalData {
  const data = loadFractalData()
  window.dispatchEvent(new CustomEvent(FRACTAL_SYNC_EVENT, { detail: data }))
  return data
}

export function calculateCuadres(
  projectId: string,
  physicalProgress: number,
  financialProgress: number,
): { difference: number; status: "ok" | "warning" | "critical" } {
  const difference = Math.abs(physicalProgress - financialProgress)

  let status: "ok" | "warning" | "critical" = "ok"
  if (difference > 15) status = "critical"
  else if (difference > 5) status = "warning"

  return { difference, status }
}
