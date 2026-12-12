"use client"

import Link from "next/link"
import { CalendarCheck, CheckCircle2, Clock, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import type { CustomerOverviewData } from "@/lib/services/api"
import { money, statusSlices } from "@/lib/booking-status"
import { MonthlyBars, StatusDonut } from "./charts"
import {
  ChartCard,
  Greeting,
  OverviewError,
  OverviewSkeleton,
  RecentBookings,
  StatCard,
} from "./overview-parts"
import { useOverview } from "./use-overview"

export function CustomerOverview() {
  const { user } = useAuth()
  const { data, failed, reload } = useOverview<CustomerOverviewData>("customer")

  if (failed) return <OverviewError onRetry={reload} />
  if (!data) return <OverviewSkeleton />
  const { stats } = data

  return (
    <div className="space-y-6">
      <Greeting
        name={user?.name}
        subtitle="Here's what's happening with your repairs."
      />

      {stats.awaitingPayment > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-100 px-5 py-4">
          <p className="text-sm font-medium text-amber-950">
            {stats.awaitingPayment} completed{" "}
            {stats.awaitingPayment === 1 ? "repair is" : "repairs are"} waiting
            for your payment.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/customer/bookings" />}
            size="sm"
            className="bg-amber-500 text-amber-950 hover:bg-amber-400"
          >
            Pay now
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          label="Total bookings"
          value={stats.total}
        />
        <StatCard
          icon={Clock}
          label="Active"
          value={stats.active}
          hint="Requested, accepted or in progress"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
        />
        <StatCard
          icon={Wallet}
          label="Total spent"
          value={money(stats.totalSpent)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="Spending"
          description="Amount paid in the last 6 months"
          className="lg:col-span-2"
        >
          <MonthlyBars data={data.monthly} format={money} />
        </ChartCard>
        <ChartCard
          title="Bookings by status"
          description="All your repair requests"
        >
          <StatusDonut
            data={statusSlices(data.byStatus)}
            centerLabel="bookings"
          />
        </ChartCard>
      </div>

      <RecentBookings
        title="Recent bookings"
        bookings={data.recent}
        viewAllHref="/dashboard/customer/bookings"
        showPerson="technician"
      />
    </div>
  )
}
