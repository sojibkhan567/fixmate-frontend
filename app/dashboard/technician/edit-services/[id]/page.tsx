import { EditServiceLoader } from "@/components/services/edit-service-loader"

export const metadata = { title: "Edit Service" }

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <div className="mx-auto max-w-5xl">
      <EditServiceLoader id={id} />
    </div>
  )
}
