"use client"

interface Tab {
  id: string
  label: string
}

interface TabsNavProps {
  tabs: Tab[]
  activeTab: string
  onTabChange: (tabId: string) => void
}

export default function TabsNav({ tabs, activeTab, onTabChange }: TabsNavProps) {
  return (
    <div className="flex border-b">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`flex-1 py-4 px-6 font-semibold transition-colors ${
            activeTab === tab.id ? "text-[#1C1C84] border-b-2 border-[#1C1C84]" : "text-gray-600 hover:text-[#1C1C84]"
          }`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
