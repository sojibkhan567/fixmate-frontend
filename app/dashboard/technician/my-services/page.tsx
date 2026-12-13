import { Metadata } from "next"
import { MyServices } from "@/components/services/my-services"

export const metadata: Metadata = {
  title: "My Services | FixMate Application",
  description: "The official services booking website.",
}

export default function MyServicesPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <MyServices />
    </div>
  )
}
