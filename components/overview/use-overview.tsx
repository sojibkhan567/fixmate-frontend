"use client"

import { useCallback, useEffect, useState } from "react"
import { getOverview } from "@/lib/services/api"

export function useOverview<T>(role: "customer" | "technician" | "admin") {
  const [data, setData] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setData(await getOverview<T>(role))
    } catch {
      setFailed(true)
    }
  }, [role])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  return { data, failed, reload: load }
}
