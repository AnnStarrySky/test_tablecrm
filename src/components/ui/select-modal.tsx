"use client"

import { useEffect } from "react"

type Item = {
  id: number
  name?: string
  full_name?: string
  short_name?: string
}

type Props = {
  title: string
  open: boolean
  items: Item[]
  onClose: () => void
  onSelect: (item: Item) => void
}

export function SelectModal({
  title,
  open,
  items,
  onClose,
  onSelect,
}: Props) {
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }

    document.addEventListener("keydown", handle)
    return () => document.removeEventListener("keydown", handle)
  }, [onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-bold mb-3">{title}</div>

        <div className="max-h-80 overflow-auto space-y-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-2 border rounded cursor-pointer hover:bg-gray-100"
              onClick={() => {
                onSelect(item)
                onClose()
              }}
            >
              {item.name || item.full_name || item.short_name}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}