"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"

export function usePayboxes() {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    api.get("/payboxes/").then((res) => {
      setData(res.data)
    })
  }, [])

  return { data }
}