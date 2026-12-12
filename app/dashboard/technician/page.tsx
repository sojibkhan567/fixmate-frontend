// app/dashboard/technician/page.tsx
import { TechnicianOverview } from "@/components/overview/technician-overview"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Technician Dashboard",
  description: "Overview of your services, approvals and pending requests.",
}

// The dashboard layout already provides <main> and the page title in the header.
export default function TechnicianOverviewPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <TechnicianOverview />
    </div>
  )
}
