"use client";

import { useState } from "react";
import CustomerIcon from "@/components/customer/CustomerIcon";
import { toggleFavorite } from "@/lib/customer-api";
import own from "@/app/customer/customer.module.css";

// Heart button that calls Toggle_Favorite for a business or a product and
// shows the state the backend reads back.
export default function FavoriteButton({
  itemId,
  itemType,
  itemName,
  initial = false,
  onChange,
  onError,
}) {
  const [favorited, setFavorited] = useState(Boolean(initial));
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    const result = await toggleFavorite(itemId, itemType);
    setBusy(false);
    if (!result.ok) {
      onError?.(result.message);
      return;
    }
    const next =
      typeof result.data?.favorited === "boolean" ? result.data.favorited : !favorited;
    setFavorited(next);
    onChange?.(next, result.message);
  }

  const label = favorited
    ? `Remove ${itemName} from favorites`
    : `Add ${itemName} to favorites`;

  return (
    <button
      type="button"
      className={`${own.heart} ${favorited ? own.heartOn : ""}`}
      onClick={handleClick}
      disabled={busy}
      aria-pressed={favorited}
      aria-label={label}
      title={label}
    >
      <CustomerIcon name="heart" size={18} filled={favorited} />
    </button>
  );
}
