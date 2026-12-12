import { ServiceForm } from "@/components/services/service-form"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Add Services | FixMate",
  description: "The official Next.js Course Dashboard, built with App Router.",
}

export default async function AddServicePage() {
  return (
    <div className="mx-auto max-w-5xl">
      <ServiceForm />
    </div>
  )
}
