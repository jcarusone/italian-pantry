import type { Product } from "@/lib/shopify/types"

const STORE_TIME_ZONE = "America/Toronto"

/** Today as "YYYY-MM-DD" in the store's time zone. */
function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: STORE_TIME_ZONE }).format(new Date())
}

/**
 * The restock date to show customers: only while the product is sold out, and only
 * if the date set in Shopify (custom.restock_date) is today or later. A past date is
 * ignored so the site never promises a day that has already gone by.
 */
export function upcomingRestockDate(product: Product): string | null {
  const date = product.restockDate
  if (product.availableForSale || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  return date >= today() ? date : null
}

function format(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-CA", { ...options, timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  )
}

/** "Dec 15" */
export const formatRestockShort = (date: string) => format(date, { month: "short", day: "numeric" })
/** "December 15" */
export const formatRestockLong = (date: string) => format(date, { month: "long", day: "numeric" })
/** "Dec" and "15", for the calendar tile. */
export const restockMonth = (date: string) => format(date, { month: "short" })
export const restockDay = (date: string) => format(date, { day: "numeric" })
