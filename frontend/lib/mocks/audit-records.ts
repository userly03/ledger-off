import { getBlocks, type ValidationBlock } from "./validation-blocks"

export interface AuditRecord extends ValidationBlock {
  // Extend ValidationBlock to maintain compatibility
}

export const mockAuditRecords: AuditRecord[] = getBlocks().map((block) => ({
  ...block,
  entidadEmisora: block.entidadEmisora ?? "Entidad no especificada",
  projectName: block.projectName ?? "Proyecto no especificado",
  fechaEmision: block.fechaEmision ?? new Date().toISOString().split("T")[0],
  validadores: block.validadores ?? [],
  contratosRelacionados: block.contratosRelacionados ?? [],
}))

export function getAuditRecords(): AuditRecord[] {
  return getBlocks().map((block) => ({
    ...block,
    entidadEmisora: block.entidadEmisora ?? "Entidad no especificada",
    projectName: block.projectName ?? "Proyecto no especificado",
    fechaEmision: block.fechaEmision ?? new Date().toISOString().split("T")[0],
    validadores: block.validadores ?? [],
    contratosRelacionados: block.contratosRelacionados ?? [],
  }))
}
