import OrdersView from "@/components/customer/views/OrdersView";

// The workspace checks the session in the browser, so it shows a loading
// shell before the guarded UI appears. That is expected for this route tree.
export const instant = false;

export const metadata = {
  title: "My orders",
};

export default function CustomerOrdersPage() {
  return <OrdersView />;
}
