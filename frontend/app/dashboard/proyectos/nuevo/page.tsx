"use client"

import { useRouter } from "next/navigation"
import CreateProjectForm from "@/components/dashboard/create-project-form"

export default function NuevoProyectoPage() {
  const router = useRouter()

  const handleBack = () => {
    router.push("/")
  }

  return <CreateProjectForm onBack={handleBack} />
}
