"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BusinessDialog from "@/components/customer/BusinessDialog";
import CustomerIcon from "@/components/customer/CustomerIcon";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import EmptyState from "@/components/partner/EmptyState";
import Field from "@/components/partner/Field";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  businessesByCategory,
  getAddresses,
  getCategories,
  searchBusinesses,
} from "@/lib/customer-api";
import { formatNumber, pluralize } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

function ResultButton({ title, meta, tag, onOpen }) {
  return (
    <button type="button" className={own.resultButton} onClick={onOpen}>
      <span className={own.listMain}>
        <span className={own.listIcon}>
          <CustomerIcon name="store" size={20} />
        </span>
        <span>
          <span className={own.listTitle} style={{ display: "block" }}>
            {title}
          </span>
          {meta && (
            <span className={own.listMeta} style={{ display: "block" }}>
              {meta}
            </span>
          )}
        </span>
      </span>
      <span className={own.inlineActions}>
        {tag}
        <CustomerIcon name="arrow" size={18} />
      </span>
    </button>
  );
}

// 3.6a: search businesses by name (Search_Platform, only businesses that
// deliver to my active address) or browse them by product category near an
// address I pick (Nearby_Businesses_By_Category). Opening one shows its page.
export default function BrowseView() {
  const router = useRouter();
  const { profile } = useCustomerSession();
  const [openId, setOpenId] = useState(null);

  const [keyword, setKeyword] = useState("");
  const [keywordError, setKeywordError] = useState(null);
  const [search, setSearch] = useState({ status: "idle" });

  const [categories, setCategories] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [setupError, setSetupError] = useState(null);
  const [category, setCategory] = useState("");
  const [addressId, setAddressId] = useState("");
  const [categoryErrors, setCategoryErrors] = useState({});
  const [nearby, setNearby] = useState({ status: "idle" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [cats, addrs] = await Promise.all([getCategories(), getAddresses()]);
      if (cancelled) return;
      if (cats.status === 401 || addrs.status === 401) {
        router.replace("/customer/login");
        return;
      }
      if (!cats.ok || !addrs.ok) {
        setSetupError(cats.ok ? addrs.message : cats.message);
      }
      const list = addrs.ok ? addrs.data || [] : [];
      setCategories(cats.ok ? cats.data || [] : []);
      setAddresses(list);
      const active = list.find((address) => address.is_active);
      if (active) setAddressId(String(active.address_id));
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSearch(event) {
    event.preventDefault();
    const value = keyword.trim();
    if (!value) {
      setKeywordError("Type part of a business name, for example Koshary.");
      return;
    }
    if (value.length > 100) {
      setKeywordError("Use 100 characters or fewer.");
      return;
    }
    setSearch({ status: "loading" });
    const result = await searchBusinesses(value);
    if (!result.ok) {
      setSearch({ status: "error", message: result.message });
      return;
    }
    setSearch({ status: "ready", keyword: value, rows: result.data || [] });
  }

  async function handleCategory(event) {
    event.preventDefault();
    const found = {};
    if (!category) found.category = "Choose a category.";
    if (!addressId) found.address_id = "Choose the address to deliver to.";
    setCategoryErrors(found);
    if (Object.keys(found).length > 0) return;
    setNearby({ status: "loading" });
    const result = await businessesByCategory(category, Number(addressId));
    if (!result.ok) {
      setNearby({ status: "error", message: result.message });
      return;
    }
    const address = addresses.find((item) => String(item.address_id) === addressId);
    setNearby({ status: "ready", category, address, rows: result.data || [] });
  }

  const noAddress = !profile?.active_address_id;

  return (
    <>
      <PageHeader
        eyebrow="Customer"
        title="Browse"
        description="Find a business by name, or see who sells what you are looking for."
      />

      {noAddress && (
        <StatusBanner tone="warning" title="You do not have an active address.">
          <p>Search shows businesses that deliver to your active address.</p>
          <div className={styles.bannerActions}>
            <Link href="/customer/addresses" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}>
              Add an address
            </Link>
          </div>
        </StatusBanner>
      )}

      {setupError && (
        <StatusBanner tone="error" title="Some of the page could not be loaded.">
          {setupError}
        </StatusBanner>
      )}

      <div className={`${own.browseGrid} ${styles.section}`}>
        <section className={styles.card} aria-labelledby="search-heading">
          <h2 className={styles.sectionTitle} id="search-heading">
            Search by name
          </h2>
          <p className={styles.sectionText} style={{ marginBottom: 14 }}>
            {profile?.active_zone
              ? `Businesses that deliver to ${profile.active_zone}.`
              : "Businesses that deliver to your active address."}
          </p>
          <form className={own.searchRow} onSubmit={handleSearch} noValidate role="search">
            <Field
              label="Business name"
              name="keyword"
              type="search"
              value={keyword}
              onChange={(event) => {
                setKeyword(event.target.value);
                setKeywordError(null);
              }}
              error={keywordError}
              placeholder="e.g. Pizza"
              maxLength={100}
            />
            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={search.status === "loading"}
              style={{ marginBottom: keywordError ? 26 : 0 }}
            >
              <CustomerIcon name="search" size={18} />
              {search.status === "loading" ? "Searching…" : "Search"}
            </button>
          </form>

          {search.status === "error" && (
            <div style={{ marginTop: 14 }}>
              <StatusBanner tone="error">{search.message}</StatusBanner>
            </div>
          )}

          {search.status === "ready" && (
            <div className={own.resultList}>
              <p className={styles.resultCount}>
                {formatNumber(search.rows.length)} {pluralize(search.rows.length, "business", "businesses")} for “{search.keyword}”
              </p>
              {search.rows.length === 0 ? (
                <EmptyState title="No businesses match that name.">
                  Try a shorter word, or browse by category.
                </EmptyState>
              ) : (
                search.rows.map((row) => (
                  <ResultButton
                    key={row.business_id}
                    title={row.business_name}
                    meta={row.priority === 1 ? "Exact match" : null}
                    onOpen={() => setOpenId(row.business_id)}
                  />
                ))
              )}
            </div>
          )}
        </section>

        <section className={styles.card} aria-labelledby="category-heading">
          <h2 className={styles.sectionTitle} id="category-heading">
            Browse by category
          </h2>
          <p className={styles.sectionText} style={{ marginBottom: 14 }}>
            Businesses in your zone come first, then the fastest zones.
          </p>
          <form className={styles.form} onSubmit={handleCategory} noValidate>
            <div className={styles.formGrid}>
              <Field
                label="Category"
                name="category"
                type="select"
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setCategoryErrors((current) => ({ ...current, category: undefined }));
                }}
                error={categoryErrors.category}
                placeholder="Choose a category"
                options={categories.map((item) => ({
                  value: item.category,
                  label: `${item.category} (${formatNumber(item.number_of_businesses)} ${pluralize(
                    item.number_of_businesses,
                    "business",
                    "businesses",
                  )})`,
                }))}
                required
              />
              <Field
                label="Deliver to"
                name="address_id"
                type="select"
                value={addressId}
                onChange={(event) => {
                  setAddressId(event.target.value);
                  setCategoryErrors((current) => ({ ...current, address_id: undefined }));
                }}
                error={categoryErrors.address_id}
                placeholder={addresses.length ? "Choose an address" : "No addresses yet"}
                options={addresses.map((address) => ({
                  value: String(address.address_id),
                  label: `${address.description} · ${address.zone_name}${address.is_active ? " (active)" : ""}`,
                }))}
                required
              />
            </div>
            <div className={styles.formActions}>
              <button
                type="submit"
                className={`${styles.btn} ${styles.btnPrimary}`}
                disabled={nearby.status === "loading"}
              >
                {nearby.status === "loading" ? "Finding…" : "Show businesses"}
              </button>
            </div>
          </form>

          {nearby.status === "error" && (
            <div style={{ marginTop: 14 }}>
              <StatusBanner tone="error">{nearby.message}</StatusBanner>
            </div>
          )}

          {nearby.status === "ready" && (
            <div className={own.resultList}>
              <p className={styles.resultCount}>
                {formatNumber(nearby.rows.length)} {pluralize(nearby.rows.length, "business", "businesses")} selling {nearby.category}
              </p>
              {nearby.rows.length === 0 ? (
                <EmptyState title="Nobody sells this right now.">
                  Choose another category.
                </EmptyState>
              ) : (
                nearby.rows.map((row) => (
                  <ResultButton
                    key={row.business_id}
                    title={row.business_name}
                    meta={`${row.zone_name}${
                      row.zone_avg_delivery_time !== null && row.zone_avg_delivery_time !== undefined
                        ? ` · zone delivers in about ${Math.round(Number(row.zone_avg_delivery_time))} min`
                        : ""
                    }`}
                    tag={
                      Number(row.same_zone) === 1 ? (
                        <span className={`${own.tag} ${own.tagOk}`}>Delivers here</span>
                      ) : (
                        <span className={own.tag}>Other zone</span>
                      )
                    }
                    onOpen={() => setOpenId(row.business_id)}
                  />
                ))
              )}
              {nearby.rows.some((row) => Number(row.same_zone) !== 1) && (
                <p className={styles.note}>
                  You can only order from businesses in the zone of your active
                  address. To order from another zone, make an address there active.
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      <BusinessDialog businessId={openId} onClose={() => setOpenId(null)} />
    </>
  );
}
