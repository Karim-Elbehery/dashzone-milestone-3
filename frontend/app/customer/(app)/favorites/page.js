import FavoritesView from "@/components/customer/views/FavoritesView";

// The workspace checks the session in the browser, so it shows a loading
// shell before the guarded UI appears. That is expected for this route tree.
export const instant = false;

export const metadata = {
  title: "Favorites",
};

export default function CustomerFavoritesPage() {
  return <FavoritesView />;
}
