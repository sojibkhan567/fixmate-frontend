"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { getMyService } from "@/lib/services/api"
import { ServiceForm } from "./service-form"
import { Service } from "@/types/services"

export function EditServiceLoader({ id }: { id: string }) {
  const [service, setService] = useState<Service | null | undefined>(undefined) // undefined = loading
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setService(await getMyService(id))
    } catch {
      setFailed(true)
    }
  }, [id])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  if (failed) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-amber-200 bg-card py-16 text-center">
        <p className="text-muted-foreground">
          We couldn&apos;t load this service.
        </p>
        <Button variant="outline" onClick={load}>
          Try again
        </Button>
      </div>
    )
  }

  if (service === undefined) {
    return (
      <div className="space-y-4 rounded-xl border border-amber-200 bg-card p-5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-10 w-2/3" />
      </div>
    )
  }

  if (service === null) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-amber-200 bg-card py-16 text-center">
        <p className="font-medium">Service not found</p>
        <p className="text-sm text-muted-foreground">
          It doesn&apos;t exist, or it isn&apos;t one of your services.
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/technician/services" />}
          className="bg-amber-500 text-amber-950 hover:bg-amber-400"
        >
          Back to my services
        </Button>
      </div>
    )
  }

  return <ServiceForm service={service} />
}
