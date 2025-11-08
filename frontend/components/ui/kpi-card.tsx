interface KpiCardProps {
  value: string | number
  label: string
  description?: string
  color?: "blue" | "green" | "red" | "yellow"
}

export default function KpiCard({ value, label, description, color = "blue" }: KpiCardProps) {
  const colorClasses = {
    blue: "text-[#1C1C84]",
    green: "text-[#00A884]",
    red: "text-[#C1121F]",
    yellow: "text-[#FFC107]",
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-4 text-center hover:shadow-lg transition-shadow">
      <div className={`text-2xl font-bold ${colorClasses[color]}`}>{value}</div>
      <div className="text-xs text-gray-600">{label}</div>
      {description && <div className="text-xs text-gray-400 mt-1">{description}</div>}
    </div>
  )
}
