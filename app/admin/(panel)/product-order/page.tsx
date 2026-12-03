import { PinnedProductsEditor, type PickerProduct } from "@/components/admin/pinned-products-editor";
import { PageTitle } from "@/components/admin/ui";
import { getPinnedProductIds } from "@/lib/cms/content";
import { getProducts } from "@/lib/shopify";
import type { Product } from "@/lib/shopify/types";

export const metadata = { title: "Product order" };

function toPicker(product: Product): PickerProduct {
  return {
    id: product.id,
    title: product.title,
    productType: product.productType,
    image: product.featuredImage?.url ?? null,
  };
}

export default async function ProductOrderPage() {
  const [pinnedIds, products] = await Promise.all([
    getPinnedProductIds(),
    getProducts({ first: 250, sortKey: "TITLE" }).catch((error) => {
      console.error("Shopify products unavailable:", error);
      return null;
    }),
  ]);

  return (
    <>
      <PageTitle
        title="Product order"
        description="Pin products to the top of the shop. Pinned products come first under “Everything”, on the homepage and on the Shop page, in the order you set here. Everything else follows by best-selling."
      />
      {products ? (
        <PinnedProductsEditor
          products={products.map(toPicker)}
          // Drop pins for products that were deleted or unpublished in Shopify.
          initialPinned={pinnedIds.filter((id) => products.some((p) => p.id === id))}
        />
      ) : (
        <p className="rounded-xl bg-pomodoro/10 px-4 py-3 text-[0.9375rem] text-pomodoro">
          Couldn’t load products from Shopify. Try again in a moment.
        </p>
      )}
    </>
  );
}
