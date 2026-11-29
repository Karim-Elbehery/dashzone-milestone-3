"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BusinessDialog from "@/components/customer/BusinessDialog";
import CustomerIcon from "@/components/customer/CustomerIcon";
import FavoriteButton from "@/components/customer/FavoriteButton";
import ProductTile from "@/components/customer/ProductTile";
import EmptyState from "@/components/partner/EmptyState";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  getFavoriteBusinesses,
  getFavoriteProducts,
  getRecommended,
} from "@/lib/customer-api";
import { formatNumber, pluralize } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

// 3.6b: my favorite products and businesses, and the products recommended
// for me. Every heart calls Toggle_Favorite.
export default function FavoritesView() {
  const router = useRouter();
  const [view, setView] = useState({ status: "loading" });
  const [message, setMessage] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [products, businesses, recommended] = await Promise.all([
        getFavoriteProducts(),
        getFavoriteBusinesses(),
        getRecommended(),
      ]);
      if (cancelled) return;
      if (products.status === 401) {
        router.replace("/customer/login");
        return;
      }
      if (!products.ok) {
        setView({ status: "error", message: products.message });
        return;
      }
      setView({
        status: "ready",
        products: products.data || [],
        businesses: businesses.ok ? businesses.data || [] : [],
        businessesError: businesses.ok ? null : businesses.message,
        recommended: recommended.ok ? recommended.data || [] : [],
      });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router, reload]);

  function dropProduct(product, favorited) {
    if (favorited) return;
    setView((current) => ({
      ...current,
      products: current.products.filter((item) => item.product_id !== product.product_id),
    }));
  }

  function dropBusiness(businessId, favorited) {
    if (favorited) {
      setReload((current) => current + 1);
      return;
    }
    setView((current) => ({
      ...current,
      businesses: current.businesses.filter((item) => item.business_id !== businessId),
    }));
  }

  const header = (
    <PageHeader
      eyebrow="Customer"
      title="Favorites"
      description="The products and businesses you saved, and picks based on what you order."
    />
  );

  if (view.status === "loading") {
    return (
      <>
        {header}
        <LoadingBlock variant="cards" />
      </>
    );
  }

  if (view.status === "error") {
    return (
      <>
        {header}
        <StatusBanner tone="error" title="Could not load your favorites.">
          {view.message}
        </StatusBanner>
      </>
    );
  }

  const favoriteIds = new Set(view.products.map((product) => product.product_id));

  return (
    <>
      {header}

      {message && (
        <StatusBanner tone={message.tone} onDismiss={() => setMessage(null)}>
          {message.text}
        </StatusBanner>
      )}

      <section className={styles.section} aria-labelledby="fav-products">
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle} id="fav-products">
              Favorite products
            </h2>
            <p className={styles.sectionText}>
              {formatNumber(view.products.length)} {pluralize(view.products.length, "product", "products")}
            </p>
          </div>
        </div>
        {view.products.length === 0 ? (
          <EmptyState
            title="No favorite products yet."
            actions={
              <Link href="/customer/browse" className={`${styles.btn} ${styles.btnSecondary}`}>
                Browse businesses
              </Link>
            }
          >
            Tap the heart on any product to save it here.
          </EmptyState>
        ) : (
          <div className={own.productGrid}>
            {view.products.map((product) => (
              <ProductTile
                key={product.product_id}
                product={{ ...product, is_favorite: true }}
                orderable={Boolean(product.is_orderable)}
                onFavoriteChange={dropProduct}
                onMessage={setMessage}
              />
            ))}
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="fav-businesses">
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle} id="fav-businesses">
              Favorite businesses
            </h2>
            <p className={styles.sectionText}>
              {formatNumber(view.businesses.length)} {pluralize(view.businesses.length, "business", "businesses")}
            </p>
          </div>
        </div>
        {view.businessesError && <StatusBanner tone="error">{view.businessesError}</StatusBanner>}
        {view.businesses.length === 0 ? (
          <EmptyState title="No favorite businesses yet.">
            Open a business and tap its heart to save it here.
          </EmptyState>
        ) : (
          <ul className={own.list}>
            {view.businesses.map((business) => (
              <li className={own.listItem} key={business.business_id}>
                <div className={own.listMain}>
                  <span className={own.listIcon}>
                    <CustomerIcon name="store" size={20} />
                  </span>
                  <div>
                    <p className={own.listTitle}>{business.business_name}</p>
                    <p className={own.listMeta}>
                      {business.zone_name}
                      {business.status !== "Active" ? ` · ${business.status}, not taking orders` : ""}
                    </p>
                  </div>
                </div>
                <div className={own.inlineActions}>
                  {Boolean(business.is_orderable) && (
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                      onClick={() => setOpenId(business.business_id)}
                    >
                      Open
                    </button>
                  )}
                  <FavoriteButton
                    itemId={business.business_id}
                    itemType="Business"
                    itemName={business.business_name}
                    initial
                    onChange={(favorited, text) => {
                      setMessage({ tone: "success", text });
                      dropBusiness(business.business_id, favorited);
                    }}
                    onError={(text) => setMessage({ tone: "error", text })}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.section} aria-labelledby="recommended">
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle} id="recommended">
              Recommended for you
            </h2>
            <p className={styles.sectionText}>
              Products you have not ordered yet, from your most-ordered
              categories, in your active zone.
            </p>
          </div>
        </div>
        {view.recommended.length === 0 ? (
          <p className={styles.note}>
            Nothing to recommend yet. Recommendations are based on your past orders.
          </p>
        ) : (
          <div className={own.productGrid}>
            {view.recommended.map((product) => (
              <ProductTile
                key={product.product_id}
                product={{ ...product, is_favorite: favoriteIds.has(product.product_id) }}
                onFavoriteChange={() => setReload((current) => current + 1)}
                onMessage={setMessage}
              />
            ))}
          </div>
        )}
      </section>

      <BusinessDialog
        businessId={openId}
        onClose={() => setOpenId(null)}
        onFavoriteChange={(details, favorited) => dropBusiness(details.business_id, favorited)}
      />
    </>
  );
}
