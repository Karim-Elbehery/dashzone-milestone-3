import PartnerHomeView from "@/components/partner/views/PartnerHomeView";

// The workspace checks the session in the browser, so it shows a loading shell
// before the guarded UI appears. That is expected for this route tree.
export const instant = false;

export const metadata = {
  title: "Home",
};

export default function PartnerHomePage() {
  return <PartnerHomeView />;
}
