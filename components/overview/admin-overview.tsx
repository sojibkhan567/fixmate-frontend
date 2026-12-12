"use client"

import Link from "next/link"
import { Banknote, CalendarCheck, Users, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import type { AdminOverviewData } from "@/lib/services/api"
import { money, statusSlices } from "@/lib/booking-status"
import { MonthlyBars, StatusDonut, TrendArea } from "./charts"
import {
  ChartCard,
  Greeting,
  OverviewError,
  OverviewSkeleton,
  StatCard,
} from "./overview-parts"
import { useOverview } from "./use-overview"

export function AdminOverview() {
  const { user } = useAuth()
  const { data, failed, reload } = useOverview<AdminOverviewData>("admin")

  if (failed) return <OverviewError onRetry={reload} />
  if (!data) return <OverviewSkeleton />
  const { stats, servicesByApproval } = data

  return (
    <div className="space-y-6">
      <Greeting
        name={user?.name}
        subtitle="A snapshot of the whole FixMate platform."
      />

      {stats.pendingServices > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-100 px-5 py-4">
          <p className="text-sm font-medium text-amber-950">
            {stats.pendingServices}{" "}
            {stats.pendingServices === 1 ? "service is" : "services are"}{" "}
            waiting for approval.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/admin/services" />}
            size="sm"
            className="bg-amber-500 text-amber-950 hover:bg-amber-400"
          >
            Review services
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Users"
          value={stats.users}
          hint={`${stats.technicians} technicians`}
        />
        <StatCard
          icon={Wrench}
          label="Services"
          value={stats.services}
          hint={`${stats.pendingServices} pending`}
        />
        <StatCard
          icon={CalendarCheck}
          label="Bookings"
          value={stats.bookings}
        />
        <StatCard
          icon={Banknote}
          label="Total revenue"
          value={money(stats.revenue)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="Revenue"
          description="Payments received in the last 6 months"
          className="lg:col-span-2"
        >
          <TrendArea
            id="admin-revenue"
            data={data.revenueMonthly}
            format={money}
          />
        </ChartCard>
        <ChartCard
          title="Bookings by status"
          description="Every booking on the platform"
        >
          <StatusDonut
            data={statusSlices(data.byStatus)}
            centerLabel="bookings"
          />
        </ChartCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="New bookings"
          description="Requests created in the last 6 months"
          className="lg:col-span-2"
        >
          <MonthlyBars data={data.bookingsMonthly} />
        </ChartCard>
        <ChartCard
          title="Services by approval"
          description={`${stats.services} services in total`}
        >
          <StatusDonut
            centerLabel="services"
            data={[
              {
                name: "Pending",
                value: servicesByApproval.pending,
                color: "#f59e0b",
              },
              {
                name: "Approved",
                value: servicesByApproval.approved,
                color: "#10b981",
              },
              {
                name: "Rejected",
                value: servicesByApproval.rejected,
                color: "#ef4444",
              },
            ]}
          />
        </ChartCard>
      </div>
    </div>
  )
}
