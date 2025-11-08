import Link from "next/link"
import type { Project } from "@/types/project"

interface ProjectCardProps {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <div
      className={`border-l-4 ${
        project.alerta === "verde"
          ? "border-[#00A884]"
          : project.alerta === "amarillo"
            ? "border-[#FFC107]"
            : "border-[#C1121F]"
      } bg-gray-50 rounded-r-lg p-4 hover:bg-gray-100 transition-colors`}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold text-gray-800">{project.nombre}</h4>
          <p className="text-sm text-gray-600">
            {project.ubicacion} • {project.presupuesto}
          </p>
        </div>
        <div
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            project.alerta === "verde"
              ? "bg-green-100 text-[#00A884]"
              : project.alerta === "amarillo"
                ? "bg-yellow-100 text-yellow-800"
                : "bg-red-100 text-[#C1121F]"
          }`}
        >
          {project.alerta === "verde" ? "NORMAL" : project.alerta === "amarillo" ? "ALERTA" : "CRÍTICO"}
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Avance: {project.avance}%</span>
          <span className="capitalize">{project.estado.replace("_", " ")}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full ${
              project.alerta === "verde"
                ? "bg-[#00A884]"
                : project.alerta === "amarillo"
                  ? "bg-[#FFC107]"
                  : "bg-[#C1121F]"
            }`}
            style={{ width: `${project.avance}%` }}
          ></div>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-1">
        {project.validadores.map((validador, index) => (
          <span key={index} className="bg-blue-100 text-[#1C1C84] text-xs px-2 py-1 rounded">
            {validador}
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <Link
          href={`/dashboard/proyectos/${project.id}/detalle`}
          className="flex-1 bg-[#1C1C84] text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-[#151566] transition-colors text-center"
        >
          Ver Detalle
        </Link>
        <Link
          href={`/dashboard/proyectos/${project.id}/avance`}
          className="flex-1 bg-[#00A884] text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-[#008866] transition-colors text-center"
        >
          Actualizar Avance
        </Link>
        <Link
          href={`/dashboard/proyectos/${project.id}/documentos`}
          className="flex-1 bg-gray-600 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors text-center"
        >
          Subir Documento
        </Link>
      </div>
    </div>
  )
}
