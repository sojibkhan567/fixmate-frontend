import { CustomerOverview } from "@/components/overview/customer-overview"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Customer Dashboard",
  description:
    "Overview of your service requests, active jobs and completed jobs.",
}

// The dashboard layout already provides <main> and the page title in the header.
export default function CustomerOverviewPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <CustomerOverview />
    </div>
  )
}
