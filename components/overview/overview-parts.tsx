import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { Booking } from "@/types/bookings"
import { money, STATUS_META } from "@/lib/booking-status"

export function Greeting({
  name,
  subtitle,
}: {
  name?: string
  subtitle: string
}) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-semibold tracking-tight">
        Welcome back{name ? `, ${name.split(" ")[0]}` : ""} 👋
      </h2>
      <p className="mt-1 text-muted-foreground">{subtitle}</p>
    </div>
  )
}

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="flex items-start gap-4 rounded-xl border border-amber-200 bg-card p-5 shadow-sm">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-1.5 truncate text-2xl font-semibold tracking-tight text-amber-950">
          {value}
        </p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  )
}

export function ChartCard({
  title,
  description,
  className = "",
  children,
}: {
  title: string
  description?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      className={`rounded-xl border border-amber-200 bg-card p-5 shadow-sm ${className}`}
    >
      <h3 className="font-semibold tracking-tight">{title}</h3>
      {description && (
        <p className="mb-4 text-sm text-muted-foreground">{description}</p>
      )}
      {!description && <div className="mb-4" />}
      {children}
    </section>
  )
}

export function RecentBookings({
  title,
  bookings,
  viewAllHref,
  showPerson,
}: {
  title: string
  bookings: Booking[]
  viewAllHref: string
  showPerson: "technician" | "customer"
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-amber-200 bg-card shadow-sm">
      <header className="flex items-center justify-between border-b border-amber-100 px-5 py-4">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <Button
          nativeButton={false}
          render={<Link href={viewAllHref} />}
          variant="ghost"
          size="sm"
          className="text-amber-800 hover:bg-amber-50"
        >
          View all
        </Button>
      </header>

      {bookings.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Nothing here yet.
        </p>
      ) : (
        <ul className="divide-y divide-amber-100">
          {bookings.map((b) => (
            <li
              key={b._id}
              className="flex items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="min-w-0">
                <p className="truncate font-medium" title={b.service?.title}>
                  {b.service?.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {showPerson === "technician"
                    ? (b.technician?.name ?? "—")
                    : b.customer?.name}{" "}
                  ·{" "}
                  {new Date(`${b.preferredDate}T00:00:00`).toLocaleDateString(
                    undefined,
                    {
                      day: "numeric",
                      month: "short",
                    }
                  )}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden text-sm font-semibold text-amber-800 sm:inline">
                  {money(
                    b.status === "completed" ? b.finalAmount : b.basePrice
                  )}
                </span>
                <Badge className={`gap-1.5 ${STATUS_META[b.status].className}`}>
                  <span className="size-1.5 rounded-full bg-current" />
                  {STATUS_META[b.status].label}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function OverviewError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-amber-200 bg-card py-16 text-center">
      <p className="text-muted-foreground">
        We couldn&apos;t load your overview.
      </p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

export function OverviewSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading overview">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  )
}
