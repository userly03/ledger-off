import { mockProjects } from "@/lib/mocks/projects"
import type { Project } from "@/types/project"

// Simula delay de red
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const projectService = {
  // GET /api/funcionario/proyectos/
  async getProjects(params?: { page?: number; search?: string }): Promise<{ projects: Project[]; total: number }> {
    await delay(300)

    let filtered = [...mockProjects]

    // Filtrar por búsqueda
    if (params?.search) {
      const searchLower = params.search.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.nombre.toLowerCase().includes(searchLower) ||
          p.codigoSIAF?.toLowerCase().includes(searchLower) ||
          p.ubicacion.toLowerCase().includes(searchLower),
      )
    }

    // Paginación
    const page = params?.page || 1
    const perPage = 10
    const start = (page - 1) * perPage
    const end = start + perPage
    const paginated = filtered.slice(start, end)

    return {
      projects: paginated,
      total: filtered.length,
    }
  },

  // GET /api/funcionario/proyectos/:id/
  async getProjectById(id: number): Promise<Project | null> {
    await delay(200)
    return mockProjects.find((p) => p.id === id) || null
  },

  // PUT /api/funcionario/proyectos/:id/avance/
  async updateProgress(id: number, data: { avance: number; fecha: string; observacion?: string }): Promise<boolean> {
    await delay(400)
    const project = mockProjects.find((p) => p.id === id)
    if (project) {
      project.avance = data.avance
      return true
    }
    return false
  },
}
