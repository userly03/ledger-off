import type { Document } from "@/types/project"

interface DocumentTableProps {
  documents: Document[]
}

export default function DocumentTable({ documents }: DocumentTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b-2 border-[#1C1C84]">
          <tr>
            <th className="text-left p-3 font-semibold text-gray-700">Nombre</th>
            <th className="text-left p-3 font-semibold text-gray-700">Tipo</th>
            <th className="text-left p-3 font-semibold text-gray-700">Fecha</th>
            <th className="text-left p-3 font-semibold text-gray-700">Estado</th>
            <th className="text-left p-3 font-semibold text-gray-700">Hash</th>
            <th className="text-left p-3 font-semibold text-gray-700">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.id} className="border-b hover:bg-gray-50">
              <td className="p-3">{doc.nombre}</td>
              <td className="p-3 capitalize">{doc.tipo}</td>
              <td className="p-3 text-gray-600">{doc.fecha}</td>
              <td className="p-3">
                <span
                  className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 w-fit ${
                    doc.estado === "validado"
                      ? "bg-green-100 text-[#00A884]"
                      : doc.estado === "pendiente"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-[#C1121F]"
                  }`}
                >
                  {doc.estado === "validado" && <span>🔒</span>}
                  {doc.estado.charAt(0).toUpperCase() + doc.estado.slice(1)}
                </span>
              </td>
              <td className="p-3 font-mono text-xs text-gray-600">{doc.hash}</td>
              <td className="p-3">
                <button className="text-[#1C1C84] hover:underline text-xs font-semibold">Ver</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
