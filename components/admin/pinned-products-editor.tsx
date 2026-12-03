"use client";

import { Loader2, Pin, PinOff, Search } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { savePinnedProducts } from "@/lib/admin/actions";

import { DragHandle, SortableItem, SortableList } from "./sortable";
import { Button, Card, Input, useUnsavedWarning } from "./ui";

export type PickerProduct = { id: string; title: string; productType: string; image: string | null };

function Thumb({ product }: { product: PickerProduct }) {
  return (
    <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-frantoio/6">
      {product.image ? (
        <img src={`${product.image}${product.image.includes("?") ? "&" : "?"}width=96`} alt="" loading="lazy" className="size-full object-cover" />
      ) : null}
    </span>
  );
}

function Name({ product }: { product: PickerProduct }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate font-medium">{product.title}</span>
      {product.productType ? <span className="truncate text-[0.8125rem] text-frantoio/50">{product.productType}</span> : null}
    </span>
  );
}

export function PinnedProductsEditor({
  products,
  initialPinned,
}: {
  products: PickerProduct[];
  initialPinned: string[];
}) {
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const [pinned, setPinned] = useState(initialPinned);
  const [saved, setSaved] = useState(JSON.stringify(initialPinned));
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();

  const dirty = JSON.stringify(pinned) !== saved;
  useUnsavedWarning(dirty);

  const pinnedRows = pinned.map((id) => byId.get(id)).filter((p): p is PickerProduct => !!p);
  const needle = query.trim().toLowerCase();
  const others = products.filter(
    (p) =>
      !pinned.includes(p.id) &&
      (!needle || p.title.toLowerCase().includes(needle) || p.productType.toLowerCase().includes(needle)),
  );

  function save() {
    startTransition(async () => {
      const result = await savePinnedProducts(pinned);
      if (result.ok) {
        setSaved(JSON.stringify(pinned));
        toast.success("Product order saved. The site is updated.");
      } else toast.error(result.error);
    });
  }

  return (
    <div className="grid grid-cols-1 gap-6 pb-28 lg:grid-cols-2 lg:items-start">
      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="font-display text-[1.5rem]">Pinned to the top</h2>
          <p className="text-[0.875rem] text-frantoio/60">Drag to change the order. The first product shows first.</p>
        </div>
        {pinnedRows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-frantoio/20 p-6 text-center text-[0.875rem] text-frantoio/50">
            Nothing pinned. The shop shows best-sellers first.
          </p>
        ) : (
          <SortableList
            items={pinnedRows}
            onChange={(rows) => setPinned(rows.map((r) => r.id))}
            className="flex flex-col gap-2"
          >
            {(product, index) => (
              <SortableItem
                key={product.id}
                id={product.id}
                className="flex items-center gap-3 rounded-xl border border-frantoio/10 bg-white p-2 pr-3"
              >
                <DragHandle label={`Drag ${product.title}`} />
                <span className="w-5 text-right text-[0.8125rem] text-frantoio/40 tabular-nums">{index + 1}</span>
                <Thumb product={product} />
                <Name product={product} />
                <Button size="sm" variant="ghost" onClick={() => setPinned(pinned.filter((id) => id !== product.id))}>
                  <PinOff className="size-4" aria-hidden="true" />
                  Unpin
                  <span className="sr-only"> {product.title}</span>
                </Button>
              </SortableItem>
            )}
          </SortableList>
        )}
      </Card>

      <Card className="flex flex-col gap-4">
        <div>
          <h2 className="font-display text-[1.5rem]">All products</h2>
          <p className="text-[0.875rem] text-frantoio/60">Pin a product to add it to the end of the pinned list.</p>
        </div>
        <label className="relative">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-frantoio/40" aria-hidden="true" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="pl-9" />
        </label>
        <ul className="flex flex-col divide-y divide-frantoio/8">
          {others.map((product) => (
            <li key={product.id} className="flex items-center gap-3 py-2">
              <Thumb product={product} />
              <Name product={product} />
              <Button size="sm" onClick={() => setPinned([...pinned, product.id])}>
                <Pin className="size-4" aria-hidden="true" />
                Pin
                <span className="sr-only"> {product.title}</span>
              </Button>
            </li>
          ))}
          {others.length === 0 ? (
            <li className="py-6 text-center text-[0.875rem] text-frantoio/50">
              {needle ? "No products match." : "Every product is pinned."}
            </li>
          ) : null}
        </ul>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-frantoio/10 bg-limestone/90 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-5 py-3 md:px-10">
          <Button variant="primary" onClick={save} disabled={!dirty || pending}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
            Save order
          </Button>
          <Button variant="ghost" disabled={!dirty || pending} onClick={() => setPinned(JSON.parse(saved))}>
            Discard
          </Button>
          <span className="text-[0.8125rem] text-frantoio/55" aria-live="polite">
            {dirty ? "Unsaved changes" : "All changes saved"}
          </span>
        </div>
      </div>
    </div>
  );
}
