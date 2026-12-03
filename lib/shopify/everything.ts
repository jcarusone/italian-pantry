import "server-only"

import { getPinnedProductIds } from "@/lib/cms/content"

import { getProducts, getProductsByIds } from "./index"
import type { Product } from "./types"

/**
 * The "Everything" list: products pinned in the admin first, in their pinned order,
 * then the rest of the catalogue by best-selling.
 */
export async function getEverythingProducts(first: number): Promise<Product[]> {
  const pinnedIds = await getPinnedProductIds()
  const [pinned, rest] = await Promise.all([
    getProductsByIds(pinnedIds),
    getProducts({ first, sortKey: "BEST_SELLING" }),
  ])

  const pinnedSet = new Set(pinned.map((p) => p.id))
  return [...pinned, ...rest.filter((p) => !pinnedSet.has(p.id))].slice(0, first)
}
