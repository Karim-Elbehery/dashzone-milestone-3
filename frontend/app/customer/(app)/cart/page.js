import CartView from "@/components/customer/views/CartView";

// The workspace checks the session in the browser, so it shows a loading
// shell before the guarded UI appears. That is expected for this route tree.
export const instant = false;

export const metadata = {
  title: "Cart and checkout",
};

export default function CustomerCartPage() {
  return <CartView />;
}
