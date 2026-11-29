import CardsView from "@/components/customer/views/CardsView";

// The workspace checks the session in the browser, so it shows a loading
// shell before the guarded UI appears. That is expected for this route tree.
export const instant = false;

export const metadata = {
  title: "My cards",
};

export default function CustomerCardsPage() {
  return <CardsView />;
}
