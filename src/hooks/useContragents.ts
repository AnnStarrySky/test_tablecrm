"use client"

import { useEffect, useState } from "react"
import { api } from "@/lib/api"

export function useContragents(phone: string) {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    if (!phone) return

    const timeout = setTimeout(() => {
      api
        .get("/contragents/", {
          params: { phone },
        })
        .then((res) => setData(res.data))
    }, 400)

    return () => clearTimeout(timeout)
  }, [phone])

  return { data }
}