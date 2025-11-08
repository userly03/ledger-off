export type EvidenceType = "Financial" | "Technical" | "Legal" | "Administrative"
export type EvidenceStatus = "Pending" | "Validated" | "Observed" | "Blocked"

export interface Evidence {
  id: string
  documentName: string
  type: EvidenceType
  amount?: number
  uploadDate: string
  uploadedBy: string
  status: EvidenceStatus
  projectId: string
  projectName: string
  ruc?: string
  supplier?: string
  hash: string
  fileUrl?: string
  observation?: string
  validatedBy?: string
  validatedAt?: string
  signature?: string
  autoValidation?: {
    priceDeviation?: number
    sunatActive?: boolean
    osceCheck?: boolean
  }
}
