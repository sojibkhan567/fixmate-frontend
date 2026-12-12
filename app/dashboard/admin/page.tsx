// app/dashboard/admin/page.tsx
import { AdminOverview } from "@/components/overview/admin-overview"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Platform overview of users, technicians and pending services.",
  robots: { index: false, follow: false },
}

// The dashboard layout already provides <main> and the page title in the header.
export default function AdminOverviewPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <AdminOverview />
    </div>
  )
}
