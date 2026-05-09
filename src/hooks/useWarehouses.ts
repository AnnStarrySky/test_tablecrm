"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"

export function useWarehouses() {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    api.get("/warehouses/").then((res) => {
      setData(res.data)
    })
  }, [])

  return { data }
}