import { mockDocuments } from "@/lib/mocks/documents"
import type { Document } from "@/types/project"

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const documentService = {
  // GET /api/funcionario/proyectos/:id/documentos/
  async getDocumentsByProject(projectId: number): Promise<Document[]> {
    await delay(250)
    return mockDocuments.filter((d) => d.proyectoId === projectId)
  },

  // POST /api/funcionario/proyectos/:id/documentos/
  async uploadDocument(projectId: number, data: { nombre: string; tipo: string; file: File }): Promise<Document> {
    await delay(500)

    // Simular generación de hash
    const hash = `0x${Math.random().toString(16).substring(2, 34)}`

    const newDoc: Document = {
      id: mockDocuments.length + 1,
      nombre: data.nombre,
      tipo: data.tipo as any,
      fecha: new Date().toISOString().split("T")[0],
      estado: "pendiente",
      hash,
      proyectoId: projectId,
    }

    mockDocuments.push(newDoc)
    return newDoc
  },
}
