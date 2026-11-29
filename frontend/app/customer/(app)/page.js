import CustomerHomeView from "@/components/customer/views/CustomerHomeView";

// The workspace checks the session in the browser, so it shows a loading
// shell before the guarded UI appears. That is expected for this route tree.
export const instant = false;

export const metadata = {
  title: "Home",
};

export default function CustomerHomePage() {
  return <CustomerHomeView />;
}
