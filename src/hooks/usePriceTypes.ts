"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"

export function usePriceTypes() {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    api.get("/price_types/").then((res) => {
      setData(res.data)
    })
  }, [])

  return { data }
}