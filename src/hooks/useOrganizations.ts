"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"

export function useOrganizations() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/organizations/")
        setData(res.data)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  return { data, loading }
}