import Link from "next/link"

interface QuickActionsProps {
  showCreateProject?: boolean
  showReportIrregularity?: boolean
}

export default function QuickActions({ showCreateProject = true, showReportIrregularity = true }: QuickActionsProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4 text-[#1C1C84]">Acciones Rápidas</h3>
      <div className="grid grid-cols-2 gap-3">
        {showCreateProject && (
          <Link
            href="/dashboard/proyectos/nuevo"
            className="bg-purple-600 text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center space-x-2 col-span-2"
          >
            <span>📝</span>
            <span>Nueva Obra / Proyecto Público</span>
          </Link>
        )}

        <button className="bg-gray-600 text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2">
          <span>📈</span>
          <span>Actualizar Avance</span>
        </button>

        <button className="bg-gray-600 text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2">
          <span>📎</span>
          <span>Subir Documento</span>
        </button>

        {showReportIrregularity && (
          <button className="bg-gray-600 text-white py-3 px-4 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors flex items-center justify-center space-x-2 col-span-2">
            <span>⚠️</span>
            <span>Reportar Irregularidad</span>
          </button>
        )}
      </div>
    </div>
  )
}
