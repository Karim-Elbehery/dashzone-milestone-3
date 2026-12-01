"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BusinessDialog from "@/components/customer/BusinessDialog";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import Field from "@/components/partner/Field";
import Icon from "@/components/partner/Icon";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  businessesByCategory,
  getAddresses,
  getCategories,
  searchBusinesses,
} from "@/lib/customer-api";
import { formatNumber, pluralize } from "@/lib/format";
import styles from "@/app/ui.module.css";
import own from "@/app/customer/customer.module.css";

function initials(name) {
  return String(name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function ResultRow({ title, meta, tag, onOpen }) {
  return (
    <li>
      <button type="button" className={`${styles.row} ${own.resultButton}`} onClick={onOpen}>
        <span className={own.storeMark} aria-hidden="true">
          {initials(title)}
        </span>
        <span className={styles.rowMain}>
          <span className={styles.rowTitle}>{title}</span>
          {meta && <span className={styles.rowSub}>{meta}</span>}
        </span>
        {tag}
        <Icon name="chevronRight" size={16} className={own.resultChevron} />
      </button>
    </li>
  );
}

function Results({ count, children, empty }) {
  return (
    <div className={own.results}>
      <p className={own.resultCount}>{count}</p>
      {empty ? <p className={own.resultEmpty}>{empty}</p> : <ul className={styles.rowList}>{children}</ul>}
    </div>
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
        title="Browse"
        description={
          profile?.active_zone
            ? `Restaurants and pharmacies that deliver to ${profile.active_zone}`
            : "Find a business by name, or see who sells what you need"
        }
      />

      {noAddress && (
        <StatusBanner tone="warning" title="You do not have an active address">
          <p>Search shows businesses that deliver to your active address.</p>
          <div className={styles.bannerActions}>
            <Link href="/customer/addresses" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}>
              Add an address
            </Link>
          </div>
        </StatusBanner>
      )}

      {setupError && (
        <StatusBanner tone="error" title="Some of the page could not be loaded">
          {setupError}
        </StatusBanner>
      )}

      <section className={styles.panel} aria-labelledby="search-heading">
        <div className={styles.panelHead}>
          <h2 className={styles.sectionTitle} id="search-heading">
            Search by name
          </h2>
        </div>
        <div className={own.panelPad}>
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
              placeholder="Koshary, pizza, pharmacy"
              maxLength={100}
            />
            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={search.status === "loading"}
            >
              <Icon name="search" size={16} />
              {search.status === "loading" ? "Searching…" : "Search"}
            </button>
          </form>

          {search.status === "error" && (
            <div className={own.panelMessage}>
              <StatusBanner tone="error">{search.message}</StatusBanner>
            </div>
          )}

          {search.status === "ready" && (
            <Results
              count={`${formatNumber(search.rows.length)} ${pluralize(search.rows.length, "business", "businesses")} for “${search.keyword}”`}
              empty={search.rows.length === 0 ? "No businesses match that name. Try a shorter word, or browse by category." : null}
            >
              {search.rows.map((row) => (
                <ResultRow
                  key={row.business_id}
                  title={row.business_name}
                  meta={row.priority === 1 ? "Exact match" : "Name contains your search"}
                  onOpen={() => setOpenId(row.business_id)}
                />
              ))}
            </Results>
          )}
        </div>
      </section>

      <section className={`${styles.panel} ${own.panelGap}`} aria-labelledby="category-heading">
        <div className={styles.panelHead}>
          <div>
            <h2 className={styles.sectionTitle} id="category-heading">
              Browse by category
            </h2>
            <p className={styles.sectionText}>Businesses in your zone come first, then the fastest zones</p>
          </div>
        </div>
        <form className={own.panelPad} onSubmit={handleCategory} noValidate>
          <fieldset className={own.categoryField}>
            <legend className={styles.label}>
              Category
              <span className="dz-sr"> (required)</span>
            </legend>
            {categories.length === 0 ? (
              <p className={own.resultEmpty}>No categories yet</p>
            ) : (
              <div className={own.categoryGrid}>
                {categories.map((item) => {
                  const selected = category === item.category;
                  return (
                    <button
                      type="button"
                      key={item.category}
                      className={`${own.category} ${selected ? own.categoryOn : ""}`}
                      aria-pressed={selected}
                      onClick={() => {
                        setCategory(item.category);
                        setCategoryErrors((current) => ({ ...current, category: undefined }));
                      }}
                    >
                      <span className={own.categoryName}>{item.category}</span>
                      <span className={own.categoryCount}>
                        {formatNumber(item.number_of_businesses)} {pluralize(item.number_of_businesses, "business", "businesses")}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {categoryErrors.category && <p className={styles.errorText}>{categoryErrors.category}</p>}
          </fieldset>

          <div className={own.categoryActions}>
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
            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={nearby.status === "loading"}
            >
              {nearby.status === "loading" ? "Finding…" : "Show businesses"}
            </button>
          </div>

          {nearby.status === "error" && (
            <div className={own.panelMessage}>
              <StatusBanner tone="error">{nearby.message}</StatusBanner>
            </div>
          )}

          {nearby.status === "ready" && (
            <Results
              count={`${formatNumber(nearby.rows.length)} ${pluralize(nearby.rows.length, "business", "businesses")} selling ${nearby.category}`}
              empty={nearby.rows.length === 0 ? "Nobody sells this right now. Choose another category." : null}
            >
              {nearby.rows.map((row) => (
                <ResultRow
                  key={row.business_id}
                  title={row.business_name}
                  meta={`${row.zone_name}${
                    row.zone_avg_delivery_time !== null && row.zone_avg_delivery_time !== undefined
                      ? ` · about ${Math.round(Number(row.zone_avg_delivery_time))} min to deliver`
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
              ))}
            </Results>
          )}
          {nearby.status === "ready" && nearby.rows.some((row) => Number(row.same_zone) !== 1) && (
            <p className={own.zoneNote}>
              You can only order from businesses in the zone of your active
              address. To order from another zone, make an address there active.
            </p>
          )}
        </form>
      </section>

      <BusinessDialog businessId={openId} onClose={() => setOpenId(null)} />
    </>
  );
}
