"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Plus } from "lucide-react"

interface SufijosEditorProps {
  sufijos: Record<string, string>
  onUpdate: (sufijos: Record<string, string>) => void
  readOnly?: boolean
}

export function SufijosEditor({ sufijos, onUpdate, readOnly = false }: SufijosEditorProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [newKey, setNewKey] = useState("")
  const [newValue, setNewValue] = useState("")

  const handleAdd = () => {
    if (newKey.trim() && newValue.trim()) {
      onUpdate({ ...sufijos, [newKey.trim()]: newValue.trim() })
      setNewKey("")
      setNewValue("")
      setIsAdding(false)
    }
  }

  const handleRemove = (key: string) => {
    const updated = { ...sufijos }
    delete updated[key]
    onUpdate(updated)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">Sufijos (Metadata)</span>
        {!readOnly && !isAdding && (
          <Button size="sm" variant="ghost" onClick={() => setIsAdding(true)} className="h-6 px-2 text-xs">
            <Plus className="h-3 w-3 mr-1" />
            Agregar
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(sufijos).map(([key, value]) => (
          <div
            key={key}
            className="inline-flex items-center gap-1 px-2 py-1 bg-purple-50 border border-purple-200 rounded-md text-xs"
          >
            <span className="font-medium text-purple-700">{key}:</span>
            <span className="text-purple-600">{value}</span>
            {!readOnly && (
              <button onClick={() => handleRemove(key)} className="ml-1 text-purple-400 hover:text-purple-600">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="flex gap-2 items-center p-2 bg-gray-50 rounded-md">
          <Input
            placeholder="clave"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            className="h-8 text-xs"
          />
          <Input
            placeholder="valor"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            className="h-8 text-xs"
          />
          <Button size="sm" onClick={handleAdd} className="h-8 px-3 text-xs">
            OK
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setIsAdding(false)
              setNewKey("")
              setNewValue("")
            }}
            className="h-8 px-2 text-xs"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
export default SufijosEditor;
