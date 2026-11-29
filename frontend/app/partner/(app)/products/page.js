import ProductsView from "@/components/partner/views/ProductsView";

export const instant = false;

export const metadata = {
  title: "Products",
};

export default function PartnerProductsPage() {
  return <ProductsView />;
}
