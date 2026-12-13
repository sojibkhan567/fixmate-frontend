"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Loader2, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  deleteService,
  getMyServices,
  setServiceAvailability,
} from "@/lib/services/api"
import { Service } from "@/types/services"

const APPROVAL: Record<string, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-900",
  },
  approved: { label: "Approved", className: "bg-emerald-100 text-emerald-900" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-900" },
}

const money = (n?: number) => `৳${Number(n ?? 0).toLocaleString()}`
const fmtDate = (d?: string) =>
  d
    ? new Date(d).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—"

export function MyServices() {
  const [services, setServices] = useState<Service[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setServices(await getMyServices())
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  const patchLocal = (id: string, changes: Partial<Service>) =>
    setServices(
      (prev) =>
        prev?.map((s) => (s._id === id ? { ...s, ...changes } : s)) ?? prev
    )

  /** Open / pause bookings for a service (optimistic, reverts if the server refuses) */
  async function toggleAvailability(s: Service, next: boolean) {
    setTogglingId(s._id)
    patchLocal(s._id, { isAvailable: next })
    try {
      const res = await setServiceAvailability(s._id, next)
      if (!res.ok)
        throw new Error(
          res.data.error ?? res.data.message ?? "Couldn't update the service"
        )
      toast.success(
        next
          ? "Bookings are open for this service"
          : "Bookings are paused for this service"
      )
    } catch (e) {
      patchLocal(s._id, { isAvailable: !next })
      toast.error(e instanceof Error ? e.message : "Network error. Try again.")
    } finally {
      setTogglingId(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await deleteService(deleteTarget._id)
      if (res.ok) {
        setServices(
          (prev) => prev?.filter((s) => s._id !== deleteTarget._id) ?? prev
        )
        toast.success("Service deleted")
        setDeleteTarget(null)
      } else {
        toast.error(
          res.data.error ?? res.data.message ?? "Couldn't delete this service"
        )
        setDeleteTarget(null)
      }
    } catch {
      toast.error("Network error. Try again.")
    } finally {
      setDeleting(false)
    }
  }

  const ApprovalBadge = ({ s }: { s: Service }) => {
    const a = APPROVAL[s.approvalStatus] ?? APPROVAL.pending
    return (
      <Badge className={`gap-1.5 ${a.className}`}>
        <span className="size-1.5 rounded-full bg-current" />
        {a.label}
      </Badge>
    )
  }

  const AvailabilitySwitch = ({ s }: { s: Service }) => (
    <Switch
      checked={s.isAvailable !== false}
      disabled={togglingId === s._id}
      onCheckedChange={(next: boolean) => toggleAvailability(s, next)}
      aria-label={`Accept bookings for ${s.title}`}
      title={s.isAvailable === false ? "Bookings paused" : "Bookings open"}
      className="data-[state=checked]:bg-amber-500 data-checked:bg-amber-500"
    />
  )

  // Row actions live in a dropdown so the table stays compact
  const Actions = ({ s }: { s: Service }) => (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Actions for ${s.title}`}
            className="size-8 hover:bg-amber-100 data-popup-open:bg-amber-100"
          />
        }
      >
        <MoreHorizontal className="size-4" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={4} className="min-w-40">
        <DropdownMenuGroup>
          <DropdownMenuItem
            render={
              <Link href={`/dashboard/technician/edit-services/${s._id}`} />
            }
          >
            <Pencil /> Edit
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setDeleteTarget(s)}
          >
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const Thumb = ({ s, className }: { s: Service; className: string }) =>
    s.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={s.image}
        alt=""
        className={`${className} shrink-0 rounded-lg object-cover`}
      />
    ) : (
      <span className={`${className} shrink-0 rounded-lg bg-amber-100`} />
    )

  const rejectedCount = (services ?? []).filter(
    (s) => s.approvalStatus === "rejected"
  ).length

  let content: React.ReactNode

  if (failed) {
    content = (
      <div className="flex flex-col items-center gap-3 py-14 text-center">
        <p className="text-muted-foreground">
          We couldn&apos;t load your services.
        </p>
        <Button variant="outline" onClick={load}>
          Try again
        </Button>
      </div>
    )
  } else if (!services) {
    content = (
      <div className="space-y-3 p-5">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    )
  } else if (services.length === 0) {
    content = (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="font-medium">You haven&apos;t added any services yet</p>
        <p className="text-sm text-muted-foreground">
          Add your first service and an admin will review it.
        </p>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/technician/add-services" />}
          className="bg-amber-500 text-amber-950 hover:bg-amber-400"
        >
          <Plus className="size-4" /> Add service
        </Button>
      </div>
    )
  } else {
    content = (
      <>
        {rejectedCount > 0 && (
          <p className="border-b border-amber-100 bg-red-50 px-5 py-3 text-sm text-red-900">
            {rejectedCount}{" "}
            {rejectedCount === 1 ? "service was" : "services were"} rejected.
            Edit it and save to send it for review again.
          </p>
        )}

        {/* Desktop table */}
        <div className="hidden lg:block">
          <Table>
            <TableHeader>
              <TableRow className="bg-amber-50/60 hover:bg-amber-50/60">
                {[
                  "Service",
                  "Category",
                  "Price",
                  "Mode",
                  "Availability",
                  "Approval",
                  "Updated",
                ].map((h) => (
                  <TableHead
                    key={h}
                    className="h-11 text-xs font-semibold tracking-wider text-amber-900/80 uppercase"
                  >
                    {h}
                  </TableHead>
                ))}
                <TableHead className="h-11 w-14 text-right text-xs font-semibold tracking-wider text-amber-900/80 uppercase">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((s) => (
                <TableRow key={s._id} className="hover:bg-amber-50/40">
                  {/* max-w-0 + w-1/4 lets the title shrink and truncate instead of stretching the table */}
                  <TableCell className="w-1/4 max-w-0 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <Thumb s={s} className="size-12" />
                      <p
                        className="min-w-0 truncate font-medium"
                        title={s.title}
                      >
                        {s.title}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>{s.category}</TableCell>
                  <TableCell className="font-semibold whitespace-nowrap text-amber-800">
                    {money(s.basePrice)}
                  </TableCell>
                  <TableCell className="capitalize">{s.serviceMode}</TableCell>
                  <TableCell>
                    <AvailabilitySwitch s={s} />
                  </TableCell>
                  <TableCell>
                    <ApprovalBadge s={s} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {fmtDate(s.updatedAt ?? s.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Actions s={s} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile / tablet cards */}
        <ul className="divide-y divide-amber-100 lg:hidden">
          {services.map((s) => (
            <li key={s._id} className="space-y-3 p-4">
              <div className="flex items-start gap-3">
                <Thumb s={s} className="size-14" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium" title={s.title}>
                    {s.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {s.category} · {money(s.basePrice)}
                  </p>
                </div>
                <AvailabilitySwitch s={s} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <ApprovalBadge s={s} />
                <Actions s={s} />
              </div>
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border border-amber-200 bg-card shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">My services</h2>
          <p className="text-sm text-muted-foreground">
            {services
              ? `${services.length} ${services.length === 1 ? "service" : "services"}`
              : "Loading…"}
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/technician/add-services" />}
          className="bg-amber-500 text-amber-950 hover:bg-amber-400"
        >
          <Plus className="size-4" /> Add service
        </Button>
      </header>

      {content}

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && !deleting && setDeleteTarget(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete this service?</DialogTitle>
            <DialogDescription>
              “{deleteTarget?.title}” will be permanently removed and customers
              will no longer find or book it. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={confirmDelete}
            >
              {deleting && <Loader2 className="size-4 animate-spin" />}
              Yes, delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
