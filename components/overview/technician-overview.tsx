"use client"

import Link from "next/link"
import { Banknote, CheckCircle2, Hammer, Inbox } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import type { TechnicianOverviewData } from "@/lib/services/api"
import { money, statusSlices } from "@/lib/booking-status"
import { StatusDonut, TrendArea } from "./charts"
import {
  ChartCard,
  Greeting,
  OverviewError,
  OverviewSkeleton,
  RecentBookings,
  StatCard,
} from "./overview-parts"
import { useOverview } from "./use-overview"

export function TechnicianOverview() {
  const { user } = useAuth()
  const { data, failed, reload } =
    useOverview<TechnicianOverviewData>("technician")

  if (failed) return <OverviewError onRetry={reload} />
  if (!data) return <OverviewSkeleton />
  const { stats } = data

  return (
    <div className="space-y-6">
      <Greeting
        name={user?.name}
        subtitle="Your requests and earnings at a glance."
      />

      {stats.newRequests > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-100 px-5 py-4">
          <p className="text-sm font-medium text-amber-950">
            You have {stats.newRequests} new{" "}
            {stats.newRequests === 1 ? "request" : "requests"} waiting for a
            response.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/technician/bookings" />}
            size="sm"
            className="bg-amber-500 text-amber-950 hover:bg-amber-400"
          >
            Review requests
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Inbox}
          label="New requests"
          value={stats.newRequests}
          hint="Waiting for you"
        />
        <StatCard
          icon={Hammer}
          label="Active jobs"
          value={stats.activeJobs}
          hint="Accepted or in progress"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
        />
        <StatCard
          icon={Banknote}
          label="Total earnings"
          value={money(stats.earnings)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="Earnings"
          description="Paid jobs in the last 6 months"
          className="lg:col-span-2"
        >
          <TrendArea
            id="technician-earnings"
            data={data.monthly}
            format={money}
          />
        </ChartCard>
        <ChartCard
          title="Requests by status"
          description={`${stats.total} requests in total`}
        >
          <StatusDonut
            data={statusSlices(data.byStatus)}
            centerLabel="requests"
          />
        </ChartCard>
      </div>

      <RecentBookings
        title="Recent requests"
        bookings={data.recent}
        viewAllHref="/dashboard/technician/requests"
        showPerson="customer"
      />
    </div>
  )
}
