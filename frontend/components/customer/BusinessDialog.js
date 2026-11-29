"use client";

import { useEffect, useState } from "react";
import CustomerIcon from "@/components/customer/CustomerIcon";
import CustomerModal from "@/components/customer/CustomerModal";
import FavoriteButton from "@/components/customer/FavoriteButton";
import ProductTile from "@/components/customer/ProductTile";
import EmptyState from "@/components/partner/EmptyState";
import LoadingBlock from "@/components/partner/LoadingBlock";
import StatusBanner from "@/components/partner/StatusBanner";
import { getBusiness } from "@/lib/customer-api";
import {
  formatHours,
  formatNumber,
  formatRating,
  pluralize,
  safeWebsiteUrl,
  websiteLabel,
} from "@/lib/format";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

function Stars({ value }) {
  const rounded = Math.round(Number(value) || 0);
  return (
    <span className={styles.stars} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} style={{ color: star <= rounded ? undefined : "var(--line-strong)" }}>
          ★
        </span>
      ))}
    </span>
  );
}

// The business page (3.6a): details, whether it is open now, its rating and
// its available products, plus favorites and Add to cart.
export default function BusinessDialog({ businessId, onClose, onFavoriteChange }) {
  const [view, setView] = useState({ status: "loading" });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!businessId) return undefined;
    let cancelled = false;
    async function load() {
      setView({ status: "loading" });
      setMessage(null);
      const result = await getBusiness(businessId);
      if (cancelled) return;
      if (!result.ok) {
        setView({ status: "error", message: result.message });
        return;
      }
      setView({ status: "ready", ...result.data });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  const details = view.details;
  const title = details?.business_name || "Business";
  const open = details && (details.is_open_now === true || Number(details.is_open_now) === 1);
  const rating = view.rating;
  const ratingCount = Number(rating?.ratings_count ?? details?.number_of_ratings ?? 0);
  const ratingValue = rating?.avg_rating ?? details?.avg_rating;
  const website = safeWebsiteUrl(details?.link_website);

  return (
    <CustomerModal open={Boolean(businessId)} onClose={onClose} title={title} wide>
      {view.status === "loading" && <LoadingBlock variant="cards" />}

      {view.status === "error" && (
        <StatusBanner tone="error" title="Could not open this business.">
          {view.message}
        </StatusBanner>
      )}

      {view.status === "ready" && details && (
        <div className={own.modalBody}>
          <div className={own.businessHero}>
            <div className={own.rowBetween}>
              <div className={own.inlineActions}>
                <span className={`${own.tag} ${open ? own.tagOk : own.tagWarn}`}>
                  {open ? "Open now" : "Closed now"}
                </span>
                {details.status !== "Active" && (
                  <span className={`${own.tag} ${own.tagWarn}`}>{details.status}</span>
                )}
              </div>
              <FavoriteButton
                itemId={details.business_id}
                itemType="Business"
                itemName={details.business_name}
                initial={view.is_favorite}
                onChange={(next, text) => {
                  setMessage({ tone: "success", text });
                  onFavoriteChange?.(details, next);
                }}
                onError={(text) => setMessage({ tone: "error", text })}
              />
            </div>

            {details.description && <p className={styles.sectionText}>{details.description}</p>}

            <div className={own.businessFacts}>
              <span className={own.businessFact}>
                <CustomerIcon name="pin" size={16} />
                {details.zone_name}
              </span>
              <span className={own.businessFact}>
                <CustomerIcon name="clock" size={16} />
                {formatHours(details.opening_hour, details.closing_hour)}
              </span>
              <span className={own.businessFact}>
                <CustomerIcon name="truck" size={16} />
                About {details.expected_delivery_time} min delivery
              </span>
              <span className={own.businessFact}>
                <Stars value={ratingValue} />
                {ratingCount > 0
                  ? `${formatRating(ratingValue)} from ${formatNumber(ratingCount)} ${pluralize(
                      ratingCount,
                      "rating",
                      "ratings",
                    )}`
                  : "No ratings yet"}
              </span>
              {website && (
                <a className={`${own.businessFact} ${styles.link}`} href={website} target="_blank" rel="noreferrer">
                  <CustomerIcon name="globe" size={16} />
                  {websiteLabel(details.link_website)}
                </a>
              )}
            </div>

            {!open && (
              <p className={styles.note}>
                You can add products to your cart now, but you can only check
                out while the business is open.
              </p>
            )}
          </div>

          {message && (
            <StatusBanner tone={message.tone} onDismiss={() => setMessage(null)}>
              {message.text}
            </StatusBanner>
          )}

          <div>
            <h3 className={styles.sectionTitle}>Available products</h3>
            <p className={styles.sectionText}>
              {formatNumber(view.products.length)}{" "}
              {pluralize(view.products.length, "product", "products")} you can order.
            </p>
          </div>

          {view.products.length === 0 ? (
            <EmptyState title="No products available right now.">
              Check back later, or add this business to your favorites.
            </EmptyState>
          ) : (
            <div className={own.productGrid}>
              {view.products.map((product) => (
                <ProductTile
                  key={product.product_id}
                  product={product}
                  showBusiness={false}
                  onMessage={setMessage}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </CustomerModal>
  );
}
