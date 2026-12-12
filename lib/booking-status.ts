import type { BookingStatus } from "@/types/bookings"

/** Badge classes + chart colour for every booking status */
export const STATUS_META: Record<
  BookingStatus,
  { label: string; className: string; color: string }
> = {
  requested: {
    label: "Requested",
    className: "bg-amber-100 text-amber-900",
    color: "#f59e0b",
  },
  accepted: {
    label: "Accepted",
    className: "bg-sky-100 text-sky-900",
    color: "#0ea5e9",
  },
  inprogress: {
    label: "In Progress",
    className: "bg-violet-100 text-violet-900",
    color: "#8b5cf6",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-900",
    color: "#10b981",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-100 text-red-900",
    color: "#ef4444",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-zinc-200 text-zinc-700",
    color: "#a1a1aa",
  },
}

export const statusSlices = (byStatus: Record<BookingStatus, number>) =>
  (Object.keys(STATUS_META) as BookingStatus[]).map((s) => ({
    name: STATUS_META[s].label,
    value: byStatus[s] ?? 0,
    color: STATUS_META[s].color,
  }))

export const money = (n?: number | null) =>
  `৳${Number(n ?? 0).toLocaleString()}`
