"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { ImagePlus, Info, Loader2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { createService, updateService } from "@/lib/services/api"
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  serviceSchema,
  type ServiceFormValues,
} from "@/lib/validations/service-schema"
import { Service } from "@/types/services"
import { uploadToImgBB } from "@/lib/api/services"

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive"

const MAX_SIZE = 5 * 1024 * 1024 // 5 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"]

type Phase = "idle" | "uploading" | "saving"

/** Pass `service` to edit it; leave it out to add a new one. */
export function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter()
  const isEdit = !!service
  const fileInput = useRef<HTMLInputElement>(null)

  const [file, setFile] = useState<File | null>(null) // newly chosen image (uploaded on submit)
  const [preview, setPreview] = useState<string | null>(null) // local preview of that file
  const [dragging, setDragging] = useState(false)
  const [phase, setPhase] = useState<Phase>("idle")

  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    mode: "onTouched",
    defaultValues: {
      title: service?.title ?? "",
      category:
        (service?.category as ServiceFormValues["category"]) ?? ("" as never),
      description: service?.description ?? "",
      basePrice: service ? String(service.basePrice) : "",
      estimatedDuration: service?.estimatedDuration ?? "",
      serviceMode:
        (service?.serviceMode as ServiceFormValues["serviceMode"]) ??
        ("" as never),
      serviceArea: service?.serviceArea ?? "",
      image: service?.image ?? "",
      isAvailable: service?.isAvailable ?? true,
    },
  })

  const descLength = (watch("description") ?? "").length
  const busy = phase !== "idle"
  const shownImage = preview ?? service?.image ?? null // new file preview, else the saved image

  // free the temporary preview URL
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview]
  )

  function pickFile(f?: File) {
    if (!f) return
    if (!ALLOWED.includes(f.type)) {
      toast.error("Use a JPG, PNG, WEBP or GIF image")
      return
    }
    if (f.size > MAX_SIZE) {
      toast.error("Image must be 5 MB or smaller")
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    clearErrors("image")
  }

  function clearFile() {
    setFile(null)
    setPreview(null)
    if (fileInput.current) fileInput.current.value = ""
  }

  async function onSubmit(values: ServiceFormValues) {
    // Create needs an image; edit keeps the current one unless a new file was chosen
    if (!file && !values.image) {
      setError("image", { message: "Upload an image for this service" })
      return
    }

    let imageUrl = values.image

    // 1) upload the new image to imgbb (through the API)
    if (file) {
      setPhase("uploading")
      try {
        imageUrl = await uploadToImgBB(file)
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Image upload failed")
        setPhase("idle")
        return
      }
    }

    // 2) create / update the service with the image URL
    setPhase("saving")
    const payload = {
      ...values,
      image: imageUrl,
      basePrice: Number(values.basePrice),
    }
    try {
      const res = isEdit
        ? await updateService(service!._id, payload)
        : await createService(payload)
      if (!res.ok) {
        toast.error(
          res.data.error ?? res.data.message ?? "Couldn't save the service"
        )
        setPhase("idle")
        return
      }
    } catch {
      toast.error("Network error. Try again.")
      setPhase("idle")
      return
    }

    toast.success(
      isEdit
        ? "Changes saved. An admin will review the service again."
        : "Service submitted. It will appear once an admin approves it."
    )
    router.push("/dashboard/technician/my-services")
    router.refresh()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="overflow-hidden rounded-xl border border-amber-200 bg-card shadow-sm"
    >
      <header className="border-b border-amber-100 px-5 py-4">
        <h2 className="text-lg font-semibold tracking-tight">
          {isEdit ? "Edit service" : "Add a new service"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isEdit
            ? "Update the details of your service."
            : "Describe the repair you offer. Customers see this on the service page."}
        </p>
      </header>

      <div className="space-y-6 p-5">
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <Info className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <p>
            {isEdit
              ? "Saving changes sends this service back to an admin for approval. It stays hidden from customers until it is approved again."
              : "New services start as Pending. An admin reviews them, and customers can book a service only after it is approved."}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: details */}
          <div className="space-y-5 lg:col-span-2">
            <Field
              id="title"
              label="Service title"
              error={errors.title?.message}
            >
              <Input
                id="title"
                placeholder="e.g. Smartphone screen replacement"
                aria-invalid={!!errors.title}
                {...register("title")}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="category"
                label="Category"
                error={errors.category?.message}
              >
                <select
                  id="category"
                  className={selectClass}
                  aria-invalid={!!errors.category}
                  {...register("category")}
                >
                  <option value="">Select a category</option>
                  {SERVICE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                id="serviceMode"
                label="Service mode"
                error={errors.serviceMode?.message}
              >
                <select
                  id="serviceMode"
                  className={selectClass}
                  aria-invalid={!!errors.serviceMode}
                  {...register("serviceMode")}
                >
                  <option value="">Select a mode</option>
                  {SERVICE_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field
              id="description"
              label="Description"
              error={errors.description?.message}
            >
              <Textarea
                id="description"
                rows={5}
                placeholder="What do you fix, what is included, and what should the customer know?"
                aria-invalid={!!errors.description}
                {...register("description")}
              />
              <p className="text-right text-xs text-muted-foreground">
                {descLength}/1500
              </p>
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="basePrice"
                label="Starting price (৳)"
                error={errors.basePrice?.message}
              >
                <Input
                  id="basePrice"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  placeholder="1500"
                  aria-invalid={!!errors.basePrice}
                  {...register("basePrice")}
                />
              </Field>
              <Field
                id="estimatedDuration"
                label="Estimated duration"
                error={errors.estimatedDuration?.message}
              >
                <Input
                  id="estimatedDuration"
                  placeholder="1–2 hours"
                  aria-invalid={!!errors.estimatedDuration}
                  {...register("estimatedDuration")}
                />
              </Field>
            </div>
            <Field
              id="serviceArea"
              label="Service area"
              error={errors.serviceArea?.message}
            >
              <Input
                id="serviceArea"
                placeholder="Mirpur, Dhaka"
                aria-invalid={!!errors.serviceArea}
                {...register("serviceArea")}
              />
            </Field>
          </div>

          {/* Right: image upload + availability */}
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="image-file">Service image</Label>

              <input
                ref={fileInput}
                id="image-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />

              <label
                htmlFor="image-file"
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  pickFile(e.dataTransfer.files?.[0])
                }}
                className={`relative flex aspect-4/3 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed text-center transition-colors ${
                  dragging
                    ? "border-amber-500 bg-amber-100"
                    : errors.image
                      ? "border-destructive bg-red-50"
                      : "border-amber-300 bg-amber-50 hover:bg-amber-100/60"
                }`}
              >
                {shownImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={shownImage}
                    alt="Service preview"
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="flex flex-col items-center gap-2 px-4 text-muted-foreground">
                    <ImagePlus className="size-8 text-amber-500" />
                    <span className="text-sm font-medium text-foreground">
                      Click or drop an image
                    </span>
                    <span className="text-xs">
                      JPG, PNG, WEBP or GIF · up to 5 MB
                    </span>
                  </span>
                )}
                {phase === "uploading" && (
                  <span className="absolute inset-0 flex items-center justify-center gap-2 bg-background/80 text-sm font-medium">
                    <Loader2 className="size-4 animate-spin" /> Uploading…
                  </span>
                )}
              </label>

              {shownImage && !busy && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => fileInput.current?.click()}
                  >
                    Change image
                  </Button>
                  {file && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={clearFile}
                    >
                      <Trash2 className="size-4" />{" "}
                      {isEdit ? "Keep current" : "Remove"}
                    </Button>
                  )}
                </div>
              )}
              {errors.image && (
                <p className="text-sm text-destructive">
                  {errors.image.message}
                </p>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-amber-200 p-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-amber-500"
                {...register("isAvailable")}
              />
              <span>
                <span className="font-medium">Available for booking</span>
                <span className="block text-xs text-muted-foreground">
                  Turn off to pause new requests.
                </span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap justify-end gap-3 border-t border-amber-100 bg-amber-50/40 px-5 py-4">
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/technician/my-services" />}
          variant="outline"
          disabled={busy}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={busy}
          className="bg-amber-500 text-amber-950 hover:bg-amber-400"
        >
          {busy && <Loader2 className="size-4 animate-spin" />}
          {phase === "uploading"
            ? "Uploading image…"
            : phase === "saving"
              ? "Saving…"
              : isEdit
                ? "Save changes"
                : "Submit for approval"}
        </Button>
      </footer>
    </form>
  )
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
