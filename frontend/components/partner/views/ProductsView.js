"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import EmptyState from "@/components/partner/EmptyState";
import Icon from "@/components/partner/Icon";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import { usePartnerSession } from "@/components/partner/PartnerSession";
import ProductFormDialog from "@/components/partner/ProductFormDialog";
import ProductTable from "@/components/partner/ProductTable";
import PromotionDialog from "@/components/partner/PromotionDialog";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  createProduct,
  getMyBusiness,
  getMyProducts,
  setPromotion,
  toggleProduct,
  updateProduct,
} from "@/lib/partner-api";
import { pluralize } from "@/lib/format";
import styles from "@/app/ui.module.css";

export default function ProductsView() {
  const router = useRouter();
  const { refreshSide } = usePartnerSession();
  const [view, setView] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [banner, setBanner] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [dialog, setDialog] = useState(null);
  const [dialogError, setDialogError] = useState(null);
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [business, products] = await Promise.all([
        getMyBusiness(),
        getMyProducts(),
      ]);
      if (cancelled) return;

      if (business.status === 401 || products.status === 401) {
        router.replace("/partner/login");
        return;
      }

      if (
        business.status === 0 ||
        business.status >= 500 ||
        products.status === 0 ||
        products.status >= 500
      ) {
        setView({
          status: "error",
          message:
            business.status === 0 || products.status === 0
              ? business.status === 0
                ? business.message
                : products.message
              : "Something went wrong on our side. Try again in a moment.",
        });
        return;
      }

      if (!business.ok) {
        setView({ status: "error", message: business.message });
        return;
      }

      if (!products.ok) {
        setView({ status: "error", message: products.message });
        return;
      }

      setView({
        status: "ready",
        business: business.data,
        products: products.data || [],
      });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  async function refreshAll() {
    const [business, products] = await Promise.all([
      getMyBusiness(),
      getMyProducts(),
    ]);
    if (business.status === 401 || products.status === 401) {
      router.replace("/partner/login");
      return;
    }
    if (business.ok && products.ok) {
      setView({
        status: "ready",
        business: business.data,
        products: products.data || [],
      });
    }
  }

  function updateProducts(products) {
    setView((current) => ({ ...current, products: products || [] }));
    refreshSide?.();
  }

  function openAddDialog() {
    setDialogError(null);
    setDialog({ product: null });
  }

  function openEditDialog(product) {
    setDialogError(null);
    setDialog({ product });
  }

  function openPromotion(product) {
    setPromoError(null);
    setPromo(product);
  }

  async function handleProductSubmit(payload) {
    if (!dialog) return;
    setSubmitting(true);
    setDialogError(null);

    const result = dialog.product
      ? await updateProduct(dialog.product.product_id, payload)
      : await createProduct(payload);

    setSubmitting(false);

    if (result.status === 401) {
      router.replace("/partner/login");
      return;
    }

    if (result.ok) {
      updateProducts(result.data);
      setBanner({ tone: "success", text: result.message });
      setDialog(null);
      return;
    }

    setDialogError(result.message);
    if (result.code === -3) await refreshAll();
    if (result.code === -4) await refreshAll();
  }

  async function handleToggle(product) {
    setBusyId(product.product_id);
    const result = await toggleProduct(
      product.product_id,
      !product.is_available,
    );
    setBusyId(null);

    if (result.status === 401) {
      router.replace("/partner/login");
      return;
    }

    if (result.ok) {
      updateProducts(result.data);
      setBanner({ tone: "success", text: result.message });
      return;
    }

    setBanner({
      tone: "error",
      title: "Could not change availability.",
      text: result.message,
    });
    if (result.code === -3 || result.code === -4) await refreshAll();
  }

  async function handlePromotionSubmit(amount) {
    if (!promo) return;
    setSubmitting(true);
    setPromoError(null);

    const result = await setPromotion(promo.product_id, amount);
    setSubmitting(false);

    if (result.status === 401) {
      router.replace("/partner/login");
      return;
    }

    if (result.ok) {
      updateProducts(result.data);
      setBanner({ tone: "success", text: result.message });
      setPromo(null);
      return;
    }

    setPromoError(result.message);
    if (result.code === -3) await refreshAll();
  }

  const header = (
    <PageHeader
      title="Products"
      description={
        view.status === "ready"
          ? `${view.products.length} ${pluralize(
              view.products.length,
              "product",
              "products",
            )} in your storefront.`
          : "Prices, availability and discounts for your storefront."
      }
      actions={
        view.status === "ready" && (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={openAddDialog}
            disabled={
              !view.business ||
              !["Active", "Pending"].includes(view.business.status)
            }
            title={
              view.business
                ? undefined
                : "Register your business first."
            }
          >
            <Icon name="plus" size={18} />
            Add product
          </button>
        )
      }
    />
  );

  if (view.status === "loading") {
    return (
      <>
        {header}
        <LoadingBlock variant="table" />
      </>
    );
  }

  if (view.status === "error") {
    return (
      <>
        {header}
        <StatusBanner tone="error" title="Could not load your products.">
          <p>{view.message}</p>
          <div className={styles.bannerActions}>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
              onClick={() => {
                setView({ status: "loading" });
                setAttempt((current) => current + 1);
              }}
            >
              <Icon name="refresh" size={17} />
              Try again
            </button>
          </div>
        </StatusBanner>
      </>
    );
  }

  const { business, products } = view;
  const status = business?.status;
  const canManage = status === "Active" || status === "Pending";

  const categories = Array.from(
    new Set(products.map((product) => product.category).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b));

  const query = search.trim().toLowerCase();
  const filtered = products.filter((product) => {
    if (query && !product.product_name.toLowerCase().includes(query)) {
      return false;
    }
    if (category !== "all" && product.category !== category) return false;
    if (availability === "available" && !product.is_available) return false;
    if (availability === "unavailable" && product.is_available) return false;
    return true;
  });

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setAvailability("all");
  }

  return (
    <>
      {header}

      {banner && (
        <StatusBanner
          tone={banner.tone}
          title={banner.title}
          onDismiss={() => setBanner(null)}
        >
          {banner.text}
        </StatusBanner>
      )}

      {!business && (
        <EmptyState
          title="Register your business first."
          actions={
            <Link
              href="/partner/business"
              className={`${styles.btn} ${styles.btnPrimary}`}
            >
              Go to my business
            </Link>
          }
        >
          Products belong to a business. Register the business, then add what
          you sell.
        </EmptyState>
      )}

      {status === "Rejected" && (
        <StatusBanner tone="error" title="Products are read-only.">
          Your business was rejected. Register your business again to manage
          products.
        </StatusBanner>
      )}

      {status === "Suspended" && (
        <StatusBanner tone="error" title="Product changes are limited.">
          <p>{business.suspension_reason}</p>
          <p>
            You can deactivate an available product. Adding, editing,
            reactivating and discounting are blocked while the business is
            suspended.
          </p>
        </StatusBanner>
      )}

      {status === "Pending" && (
        <StatusBanner tone="warning" title="Products go live after approval.">
          You can add and prepare products now. They become orderable when an
          admin approves the business.
        </StatusBanner>
      )}

      {business && products.length > 0 && (
        <>
          <div className={styles.toolbar}>
            <div className={styles.toolbarField}>
              <label className="dz-sr" htmlFor="product-search">
                Search products
              </label>
              <input
                id="product-search"
                type="search"
                className={styles.input}
                placeholder="Search products"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className={styles.toolbarFilter}>
              <label className="dz-sr" htmlFor="product-category">
                Filter by category
              </label>
              <select
                id="product-category"
                className={styles.select}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.toolbarFilter}>
              <label className="dz-sr" htmlFor="product-availability">
                Filter by availability
              </label>
              <select
                id="product-availability"
                className={styles.select}
                value={availability}
                onChange={(event) => setAvailability(event.target.value)}
              >
                <option value="all">All availability</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>

            <span className={styles.resultCount}>
              {filtered.length} of {products.length}
            </span>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No products match these filters."
              actions={
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnSecondary}`}
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              }
            >
              Try a different search, category or availability.
            </EmptyState>
          ) : (
            <ProductTable
              products={filtered}
              businessStatus={status}
              busyId={busyId}
              onEdit={openEditDialog}
              onToggle={handleToggle}
              onPromotion={openPromotion}
            />
          )}
        </>
      )}

      {business && products.length === 0 && (
        <EmptyState
          title="You have not added any products yet."
          actions={
            canManage ? (
              <button
                type="button"
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={openAddDialog}
              >
                <Icon name="plus" size={18} />
                Add product
              </button>
            ) : undefined
          }
        >
          {canManage
            ? "Add the first product so customers can order from you."
            : "Products can be added once the business can manage its storefront."}
        </EmptyState>
      )}

      {dialog && (
        <ProductFormDialog
          key={dialog.product?.product_id ?? "new"}
          product={dialog.product}
          categories={categories}
          submitting={submitting}
          serverError={dialogError}
          onClose={() => {
            setDialog(null);
            setDialogError(null);
          }}
          onSubmit={handleProductSubmit}
          onEditDiscount={(product) => {
            setDialog(null);
            setDialogError(null);
            openPromotion(product);
          }}
        />
      )}

      {promo && (
        <PromotionDialog
          key={promo.product_id}
          product={promo}
          submitting={submitting}
          serverError={promoError}
          onClose={() => {
            setPromo(null);
            setPromoError(null);
          }}
          onSubmit={handlePromotionSubmit}
        />
      )}
    </>
  );
}
