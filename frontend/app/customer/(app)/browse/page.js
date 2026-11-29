import BrowseView from "@/components/customer/views/BrowseView";

// The workspace checks the session in the browser, so it shows a loading
// shell before the guarded UI appears. That is expected for this route tree.
export const instant = false;

export const metadata = {
  title: "Browse",
};

export default function CustomerBrowsePage() {
  return <BrowseView />;
}
