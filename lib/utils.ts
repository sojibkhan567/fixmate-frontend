export { cn } from "cn"

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount)
}

export const money = (n?: number | null) =>
  `৳${Number(n ?? 0).toLocaleString()}`
