export interface ValidationBlock {
  hashOriginal: string
  currentHash: string
  projectId: string
  projectName: string
  entidadEmisora: string // Renamed from entityName
  type: "Avance" | "Corrección" | "Compra" | "Entrega" | "Documento"
  status: "pendiente_revision" | "en_revision" | "validado" | "con_discrepancia" | "rechazado" | "observado"
  validadores: Array<{
    rol: "MEF" | "Contraloría" | "CIP"
    nombre?: string
    decision: "pendiente" | "aprobado" | "rechazado" | "observado"
    comentario?: string
    timestamp?: string
  }>
  referenceHash?: string
  emittedBy: "Funcionario Público"
  fechaEmision: string // Renamed from emittedAt
  descripcion?: string
  montoAfectado?: string
  contratosRelacionados?: Array<{
    // Added contratosRelacionados field
    nombre: string
    monto: number
    fecha: string
  }>
}

const STORAGE_KEY = "fractal_validation_blocks"

function generateShortHash(): string {
  return Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
}

function getFromLocalStorage(): ValidationBlock[] {
  if (typeof window === "undefined") return []
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error("[Fractal] Error reading from localStorage:", error)
    return []
  }
}

function saveToLocalStorage(blocks: ValidationBlock[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blocks))
    console.log(`[Fractal] Saved ${blocks.length} blocks to localStorage`)
  } catch (error) {
    console.error("[Fractal] Error saving to localStorage:", error)
  }
}

let mockValidationBlocks: ValidationBlock[] = [
  {
    hashOriginal: "a3f5d8e2c1b4a7f9e3d2c5b8a1f4e7d9c2b5a8e1f4d7c0b3a6e9f2d5c8b1a4e7",
    currentHash: "a3f5d8e2c1b4a7f9e3d2c5b8a1f4e7d9c2b5a8e1f4d7c0b3a6e9f2d5c8b1a4e7",
    projectId: "1",
    projectName: "Hospital Lima Norte",
    entidadEmisora: "Ministerio de Salud", // Renamed from entityName
    type: "Avance",
    status: "validado",
    validadores: [
      { rol: "MEF", nombre: "Econ. María Torres", decision: "aprobado", timestamp: "2025-10-28T10:30:00" },
      { rol: "Contraloría", nombre: "Lic. Pedro Sánchez", decision: "aprobado", timestamp: "2025-10-28T14:15:00" },
      { rol: "CIP", nombre: "Ing. Juan Pérez", decision: "aprobado", timestamp: "2025-10-28T16:45:00" },
    ],
    emittedBy: "Funcionario Público",
    fechaEmision: "2025-10-27", // Renamed from emittedAt and formatted as ISO date
    descripcion: "Actualización de avance físico al 65%",
    contratosRelacionados: [
      // Added related contracts
      { nombre: "Contrato de Materiales", monto: 850000, fecha: "2024-02-01" },
      { nombre: "Contrato de Maquinaria", monto: 420000, fecha: "2024-02-10" },
    ],
  },
  {
    hashOriginal: "b7e2f9d3c4a5b8e1f4d7c0b3a6e9f2d5c8b1a4e7d0c3b6a9f2e5d8c1b4a7e0f3",
    currentHash: "b7e2f9d3c4a5b8e1f4d7c0b3a6e9f2d5c8b1a4e7d0c3b6a9f2e5d8c1b4a7e0f3",
    projectId: "2",
    projectName: "Carretera Interoceánica",
    entidadEmisora: "Ministerio de Transportes", // Renamed from entityName
    type: "Compra",
    status: "pendiente_revision",
    validadores: [
      { rol: "MEF", decision: "pendiente" },
      { rol: "Contraloría", decision: "pendiente" },
      { rol: "CIP", decision: "pendiente" },
    ],
    emittedBy: "Funcionario Público",
    fechaEmision: "2025-10-29", // Renamed from emittedAt and formatted as ISO date
    descripcion: "Compra de materiales de construcción",
    montoAfectado: "S/ 2,500,000",
    contratosRelacionados: [
      // Added related contracts
      { nombre: "Contrato de Asfalto", monto: 1200000, fecha: "2024-01-10" },
    ],
  },
  {
    hashOriginal: "c9d4a7e0f3b6c9d2a5e8f1b4d7c0a3e6f9b2d5c8a1e4f7b0d3c6a9e2f5d8b1c4",
    currentHash: "c9d4a7e0f3b6c9d2a5e8f1b4d7c0a3e6f9b2d5c8a1e4f7b0d3c6a9e2f5d8b1c4",
    projectId: "3",
    projectName: "Colegio Alto Andino",
    entidadEmisora: "Ministerio de Educación", // Renamed from entityName
    type: "Corrección",
    status: "con_discrepancia",
    validadores: [
      {
        rol: "MEF",
        nombre: "Econ. María Torres",
        decision: "rechazado",
        comentario: "Requiere justificación adicional del sobrecosto",
        timestamp: "2025-10-29T09:00:00",
      },
      { rol: "Contraloría", decision: "pendiente" },
      { rol: "CIP", decision: "pendiente" },
    ],
    emittedBy: "Funcionario Público",
    fechaEmision: "2025-10-28", // Renamed from emittedAt and formatted as ISO date
    descripcion: "Corrección de precio unitario en cemento",
    montoAfectado: "S/ 450,000",
    contratosRelacionados: [
      // Added related contracts
      { nombre: "Contrato de Cemento", monto: 450000, fecha: "2024-01-15" },
    ],
  },
]

if (typeof window !== "undefined") {
  const stored = getFromLocalStorage()
  if (stored.length > 0) {
    mockValidationBlocks = stored
    console.log(`[Fractal] Loaded ${stored.length} blocks from localStorage`)
  } else {
    saveToLocalStorage(mockValidationBlocks)
  }
}

export function getBlocks(): ValidationBlock[] {
  const stored = getFromLocalStorage()
  return stored.length > 0 ? stored : mockValidationBlocks
}

export function upsertBlock(
  block: Omit<ValidationBlock, "validadores" | "fechaEmision" | "currentHash">,
): ValidationBlock {
  const blocks = getBlocks()

  const newBlock: ValidationBlock = {
    ...block,
    currentHash: block.hashOriginal,
    entidadEmisora: block.entidadEmisora || "Entidad no especificada",
    projectName: block.projectName || "Proyecto no especificado",
    validadores: [
      { rol: "MEF", decision: "pendiente" },
      { rol: "Contraloría", decision: "pendiente" },
      { rol: "CIP", decision: "pendiente" },
    ],
    fechaEmision: new Date().toISOString().split("T")[0], // Use ISO date format (YYYY-MM-DD)
    contratosRelacionados: block.contratosRelacionados || [],
  }

  const existingIndex = blocks.findIndex((b) => b.hashOriginal === block.hashOriginal)
  if (existingIndex >= 0) {
    blocks[existingIndex] = newBlock
  } else {
    blocks.push(newBlock)
  }

  saveToLocalStorage(blocks)
  mockValidationBlocks = blocks

  console.log(`[Fractal] Block upserted: ${newBlock.currentHash}, type: ${newBlock.type}, status: ${newBlock.status}`)

  return newBlock
}

export function setValidatorDecision(
  hashOriginal: string,
  rol: "MEF" | "Contraloría" | "CIP",
  decision: "aprobado" | "rechazado" | "observado",
  comentario?: string,
): ValidationBlock | null {
  const blocks = getBlocks()
  const block = blocks.find((b) => b.hashOriginal === hashOriginal)

  if (!block) {
    console.error(`[Fractal] Block not found: ${hashOriginal}`)
    return null
  }

  const validator = block.validadores.find((v) => v.rol === rol)
  if (!validator) {
    console.error(`[Fractal] Validator not found: ${rol}`)
    return null
  }

  validator.decision = decision
  validator.comentario = comentario
  validator.timestamp = new Date().toISOString()

  const approvedCount = block.validadores.filter((v) => v.decision === "aprobado").length
  const rejectedCount = block.validadores.filter((v) => v.decision === "rechazado").length
  const observedCount = block.validadores.filter((v) => v.decision === "observado").length

  if (approvedCount >= 2) {
    block.status = "validado"
  } else if (rejectedCount >= 1) {
    block.status = "con_discrepancia"
  } else if (observedCount >= 1) {
    block.status = "observado"
  } else {
    block.status = "en_revision"
  }

  saveToLocalStorage(blocks)
  mockValidationBlocks = blocks

  console.log(`[Fractal] Decision set: ${hashOriginal}, ${rol}, ${decision}, status: ${block.status}`)

  if (typeof window !== "undefined") {
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))
  }

  return block
}

export function getValidationBlocksByProject(projectId: string): ValidationBlock[] {
  return getBlocks().filter((block) => block.projectId === projectId)
}

export function getValidationBlockByHash(hash: string): ValidationBlock | undefined {
  return getBlocks().find((block) => block.hashOriginal === hash)
}

export function getValidationStats() {
  const blocks = getBlocks()
  const total = blocks.length
  const validado = blocks.filter((b) => b.status === "validado").length
  const pendiente = blocks.filter((b) => b.status === "pendiente_revision").length
  const rechazado = blocks.filter((b) => b.status === "con_discrepancia").length
  const enRevision = blocks.filter((b) => b.status === "en_revision").length
  const observado = blocks.filter((b) => b.status === "observado").length

  return {
    total,
    validado,
    pendiente,
    rechazado,
    enRevision,
    observado,
    validadoPercent: total > 0 ? Math.round((validado / total) * 100) : 0,
    pendientePercent: total > 0 ? Math.round((pendiente / total) * 100) : 0,
    rechazadoPercent: total > 0 ? Math.round((rechazado / total) * 100) : 0,
    enRevisionPercent: total > 0 ? Math.round((enRevision / total) * 100) : 0,
    observadoPercent: total > 0 ? Math.round((observado / total) * 100) : 0,
  }
}

export function getPendingBlocks(): ValidationBlock[] {
  return getBlocks().filter(
    (block) => block.status === "pendiente_revision" || block.status === "en_revision" || block.status === "observado",
  )
}

export function getBlocksByStatus(status: ValidationBlock["status"]): ValidationBlock[] {
  return getBlocks().filter((block) => block.status === status)
}

export function generateBlockHash(): string {
  return generateShortHash()
}
