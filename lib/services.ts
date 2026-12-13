import { Home, Truck, Wrench, type LucideIcon } from "lucide-react"
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
} from "@/lib/validations/service-schema"

/*
 * Filter options for the Services page.
 * The categories and modes come from the SAME lists the technician's Add / Edit Service form
 * uses (lib/validations/service-schema.ts), so a filter value always matches what is saved
 * in the database, and the two can never drift apart.
 */

export type ServiceMode = (typeof SERVICE_MODES)[number] // "On-site" | "Pickup & Drop" | "Workshop"

export interface Service {
  _id: string
  title: string
  category: string
  serviceMode: ServiceMode
  serviceArea: string
  basePrice: number // was startingPrice: services are saved with basePrice
  image?: string
  technicianName?: string
  technician?: { name: string } | null
}

export const CATEGORY_ITEMS = [
  { value: "all", label: "All categories" },
  ...SERVICE_CATEGORIES.map((c) => ({ value: c, label: c })),
  // → Smartphone, Laptop & PC, AC, Refrigerator, TV, Washing Machine, Electrical
]

export const MODE_ITEMS = [
  { value: "all", label: "Any service mode" },
  ...SERVICE_MODES.map((m) => ({ value: m, label: m })),
  // → On-site, Pickup & Drop, Workshop
]

export const SORT_ITEMS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
]

export const MODE_META: Record<
  ServiceMode,
  { label: string; icon: LucideIcon }
> = {
  "On-site": { label: "On-site", icon: Home },
  "Pickup & Drop": { label: "Pickup & Drop", icon: Truck },
  Workshop: { label: "Workshop", icon: Wrench },
}

/** Safe lookup for old records whose mode isn't one of the three current values */
export const modeMeta = (mode: string) =>
  MODE_META[mode as ServiceMode] ?? { label: mode, icon: Wrench }
