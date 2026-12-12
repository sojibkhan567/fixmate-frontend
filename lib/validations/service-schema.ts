import { z } from "zod"

export const SERVICE_CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
] as const

export const SERVICE_MODES = ["On-site", "Pickup & Drop", "Workshop"] as const

export const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(80, "Title must be 80 characters or fewer"),
  category: z.enum(SERVICE_CATEGORIES, { message: "Choose a category" }),
  description: z
    .string()
    .trim()
    .min(30, "Describe the service in at least 30 characters")
    .max(1500, "Description must be 1500 characters or fewer"),
  // kept as text in the form, converted to a number on submit
  basePrice: z
    .string()
    .trim()
    .refine((v) => Number(v) > 0, "Enter a price greater than 0"),
  estimatedDuration: z
    .string()
    .trim()
    .min(2, "Enter an estimated duration, e.g. 1–2 hours")
    .max(40, "Duration is too long"),
  serviceMode: z.enum(SERVICE_MODES, { message: "Choose a service mode" }),
  serviceArea: z
    .string()
    .trim()
    .min(2, "Enter your service area")
    .max(80, "Area is too long"),
  // existing image URL (edit). A new image is picked as a file and uploaded on submit.
  image: z.string().trim(),
  isAvailable: z.boolean(),
})

export type ServiceFormValues = z.infer<typeof serviceSchema>
