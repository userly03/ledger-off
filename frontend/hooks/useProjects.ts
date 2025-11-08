"use client"

import { useState, useEffect } from "react"
import type { Project } from "@/types/project"
import { projectService } from "@/lib/services/projectService"

export function useProjects(params?: { page?: number; search?: string }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await projectService.getProjects(params)
        setProjects(data.projects)
        setTotal(data.total)
      } catch (err) {
        setError("Error al cargar proyectos")
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [params]) // Updated dependency array to use the entire params object

  return { projects, total, loading, error }
}

export function useProject(id: number) {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await projectService.getProjectById(id)
        setProject(data)
      } catch (err) {
        setError("Error al cargar proyecto")
      } finally {
        setLoading(false)
      }
    }

    fetchProject()
  }, [id])

  return { project, loading, error }
}
