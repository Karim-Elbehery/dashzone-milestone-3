"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CustomerIcon from "@/components/customer/CustomerIcon";
import CustomerModal from "@/components/customer/CustomerModal";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import EmptyState from "@/components/partner/EmptyState";
import Field from "@/components/partner/Field";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  checkout,
  createCart,
  getCards,
  getCart,
  getVouchers,
  previewCheckout,
  removeFromCart,
} from "@/lib/customer-api";
import { cardLabel, voucherLabel } from "@/lib/customer-format";
import { formatDate, formatEGP, formatNumber, pluralize, todayISO } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

const METHODS = [
  { value: "Cash", title: "Cash", text: "Pay the rider on delivery." },
  { value: "Card", title: "Card", text: "Use a saved card." },
  { value: "Wallet", title: "Wallet", text: "Use your wallet balance." },
];

function groupByBusiness(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.business_id)) {
      groups.set(item.business_id, {
        business_id: item.business_id,
        business_name: item.business_name,
        items: [],
      });
    }
    groups.get(item.business_id).items.push(item);
  }
  return [...groups.values()];
}

function Summary({ preview }) {
  if (!preview) return null;
  return (
    <div className={own.summary}>
      <div className={own.summaryRow}>
        <span>Products</span>
        <strong>{formatEGP(preview.subtotal)}</strong>
      </div>
      <div className={own.summaryRow}>
        <span>
          Delivery fees ({formatNumber(preview.businesses.length)}{" "}
          {pluralize(preview.businesses.length, "business", "businesses")})
        </span>
        <strong>{formatEGP(preview.delivery_fees)}</strong>
      </div>
      {Number(preview.discount) > 0 && (
        <div className={`${own.summaryRow} ${own.summaryDiscount}`}>
          <span>Voucher discount</span>
          <strong>− {formatEGP(preview.discount)}</strong>
        </div>
      )}
      <div className={own.summaryTotal}>
        <span>Total</span>
        <span>{formatEGP(preview.total)}</span>
      </div>
    </div>
  );
}

// 3.5d + 3.5e: the active cart for my active address, and checkout with a
// payment method and an optional voucher. Before confirming, the customer sees
// how the total is built from each business, the delivery fees and the voucher.
export default function CartView() {
  const router = useRouter();
  const { profile, refresh, refreshCart } = useCustomerSession();
  const [view, setView] = useState({ status: "loading" });
  const [cards, setCards] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [banner, setBanner] = useState(null);
  const [busy, setBusy] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState(null);
  const [method, setMethod] = useState("Cash");
  const [cardId, setCardId] = useState("");
  const [voucherId, setVoucherId] = useState("");
  const [payErrors, setPayErrors] = useState({});
  const [confirming, setConfirming] = useState(false);
  const [placed, setPlaced] = useState(null);

  const loadPreview = useCallback(async (voucher) => {
    const result = await previewCheckout(voucher ? Number(voucher) : null);
    if (result.ok) {
      setPreview(result.data);
      setPreviewError(null);
    } else {
      setPreview(null);
      setPreviewError(result.code === -9 ? null : result.message);
    }
    return result;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [cart, myCards, myVouchers] = await Promise.all([getCart(), getCards(), getVouchers()]);
      if (cancelled) return;
      if (cart.status === 401) {
        router.replace("/customer/login");
        return;
      }
      if (!cart.ok) {
        setView({ status: "error", message: cart.message });
        return;
      }
      setCards(myCards.ok ? myCards.data || [] : []);
      setVouchers(myVouchers.ok ? myVouchers.data || [] : []);
      setView({ status: "ready", cartId: cart.data?.cart_id, items: cart.data?.items || [] });
      if ((cart.data?.items || []).length > 0) await loadPreview(null);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router, loadPreview]);

  async function handleCreateCart() {
    setBusy("create");
    const result = await createCart();
    setBusy(null);
    setBanner({ tone: result.ok ? "success" : "error", text: result.message });
    if (result.ok || result.code === -2) {
      setView({ status: "ready", cartId: result.data?.cart_id, items: result.data?.items || [] });
    }
  }

  async function handleRemove(item) {
    setBusy(`remove-${item.product_id}`);
    const result = await removeFromCart(item.product_id);
    setBusy(null);
    setBanner({
      tone: result.ok ? "success" : "error",
      text: result.ok ? `${item.product_name} was removed from your cart.` : result.message,
    });
    if (result.ok) {
      const items = result.data?.items || [];
      setView((current) => ({ ...current, items }));
      refreshCart();
      if (items.length > 0) await loadPreview(voucherId);
      else setPreview(null);
    }
  }

  async function handleVoucher(event) {
    const value = event.target.value;
    setVoucherId(value);
    await loadPreview(value);
  }

  async function handleReview(event) {
    event.preventDefault();
    const found = {};
    if (method === "Card" && !cardId) found.card = "Choose the card to pay with.";
    setPayErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy("preview");
    const result = await loadPreview(voucherId);
    setBusy(null);
    if (result.ok) setConfirming(true);
    else setBanner({ tone: "error", text: result.message });
  }

  async function handleCheckout() {
    setBusy("checkout");
    const result = await checkout({
      voucherId: voucherId ? Number(voucherId) : null,
      paymentMethod: method,
      cardId: method === "Card" ? Number(cardId) : null,
    });
    setBusy(null);
    setConfirming(false);
    if (!result.ok) {
      setBanner({ tone: "error", title: "Your order was not placed.", text: result.message });
      return;
    }
    setPlaced(result.data);
    setBanner(null);
    setPreview(null);
    setVoucherId("");
    setView((current) => ({ ...current, cartId: null, items: [] }));
    refresh();
    refreshCart();
    getVouchers().then((res) => res.ok && setVouchers(res.data || []));
  }

  const header = (
    <PageHeader
      eyebrow="Customer"
      title="Cart and checkout"
      description={
        profile?.active_address
          ? `Delivering to ${profile.active_address} · ${profile.active_zone}.`
          : "Add an active address to start a cart."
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
        <StatusBanner tone="error" title="Could not load your cart.">
          {view.message}
        </StatusBanner>
      </>
    );
  }

  const groups = groupByBusiness(view.items);
  const units = view.items.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const unavailable = view.items.filter((item) => !item.is_available);
  const wallet = Number(profile?.wallet_balance || 0);
  const today = todayISO();
  const usableCards = cards.filter((card) => String(card.expiration_date).slice(0, 10) >= today);

  return (
    <>
      {header}

      {placed && (
        <StatusBanner tone="success" title="Your order is placed." onDismiss={() => setPlaced(null)}>
          <p>
            Order #{placed.order_id} · {formatEGP(placed.total_amount)} by {placed.payment_method}.
            You can follow each part of it on your orders page.
          </p>
          <div className={styles.bannerActions}>
            <Link href="/customer/orders" className={`${styles.btn} ${styles.btnPrimary} ${styles.btnSmall}`}>
              Track my order
            </Link>
          </div>
        </StatusBanner>
      )}

      {banner && (
        <StatusBanner tone={banner.tone} title={banner.title} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      {!view.cartId && (
        <div className={styles.section}>
          <EmptyState
            title={placed ? "Ready for the next one?" : "You do not have a cart yet."}
            actions={
              <>
                {profile?.active_address_id ? (
                  <button
                    type="button"
                    className={`${styles.btn} ${styles.btnPrimary}`}
                    onClick={handleCreateCart}
                    disabled={busy === "create"}
                  >
                    <CustomerIcon name="bag" size={18} />
                    {busy === "create" ? "Creating…" : "Create a cart for my active address"}
                  </button>
                ) : (
                  <Link href="/customer/addresses" className={`${styles.btn} ${styles.btnPrimary}`}>
                    Add an address first
                  </Link>
                )}
                <Link href="/customer/browse" className={`${styles.btn} ${styles.btnSecondary}`}>
                  Browse businesses
                </Link>
              </>
            }
          >
            A cart belongs to your active address, and you can only add
            products from businesses in its zone.
          </EmptyState>
        </div>
      )}

      {view.cartId && view.items.length === 0 && (
        <div className={styles.section}>
          <EmptyState
            title="Your cart is empty."
            actions={
              <Link href="/customer/browse" className={`${styles.btn} ${styles.btnPrimary}`}>
                <CustomerIcon name="search" size={18} />
                Find products
              </Link>
            }
          >
            Open a business and add products with a quantity and an optional note.
          </EmptyState>
        </div>
      )}

      {view.cartId && view.items.length > 0 && (
        <div className={`${own.twoCol} ${styles.section}`}>
          <section aria-labelledby="items-heading" className={styles.stack}>
            <div className={styles.sectionHead} style={{ marginBottom: 0 }}>
              <div>
                <h2 className={styles.sectionTitle} id="items-heading">
                  In your cart
                </h2>
                <p className={styles.sectionText}>
                  {formatNumber(units)} {pluralize(units, "item", "items")} from{" "}
                  {formatNumber(groups.length)} {pluralize(groups.length, "business", "businesses")}. Each
                  business is delivered separately.
                </p>
              </div>
              <Link href="/customer/browse" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}>
                <CustomerIcon name="plus" size={17} />
                Add more
              </Link>
            </div>

            {unavailable.length > 0 && (
              <StatusBanner tone="warning" title="Some products are not available any more.">
                Remove {unavailable.map((item) => item.product_name).join(", ")} before checking out.
              </StatusBanner>
            )}

            {groups.map((group) => (
              <div className={`${styles.card} ${own.cartGroup}`} key={group.business_id}>
                <div className={own.cartGroupHead}>
                  <span className={own.inlineActions}>
                    <CustomerIcon name="store" size={18} />
                    {group.business_name}
                  </span>
                  <span className={own.price}>
                    {formatEGP(group.items.reduce((total, item) => total + Number(item.line_total), 0))}
                  </span>
                </div>
                {group.items.map((item) => (
                  <div className={own.cartLine} key={item.product_id}>
                    <div>
                      <p className={own.productTitle}>
                        {item.product_name}{" "}
                        {!item.is_available && <span className={`${own.tag} ${own.tagWarn}`}>Unavailable</span>}
                      </p>
                      <p className={own.productSub}>
                        {formatEGP(item.unit_price)} each
                        {item.notes ? ` · Note: ${item.notes}` : ""}
                      </p>
                    </div>
                    <span className={own.cartQty}>
                      × {item.quantity} = <strong className={own.price}>{formatEGP(item.line_total)}</strong>
                    </span>
                    <button
                      type="button"
                      className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
                      onClick={() => handleRemove(item)}
                      disabled={busy === `remove-${item.product_id}`}
                      aria-label={`Remove ${item.product_name} from your cart`}
                    >
                      <CustomerIcon name="trash" size={17} />
                      {busy === `remove-${item.product_id}` ? "Removing…" : "Remove"}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </section>

          <section className={`${styles.card} ${own.sticky}`} aria-labelledby="checkout-heading">
            <h2 className={styles.sectionTitle} id="checkout-heading">
              Checkout
            </h2>
            <form className={styles.form} onSubmit={handleReview} noValidate style={{ marginTop: 16 }}>
              <fieldset className={styles.field} style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className={styles.label}>Payment method</legend>
                <div className={styles.choiceGrid} role="radiogroup" aria-label="Payment method">
                  {METHODS.map((item) => (
                    <label
                      key={item.value}
                      className={`${styles.choice} ${method === item.value ? styles.choiceSelected : ""}`}
                    >
                      <input
                        className={styles.choiceInput}
                        type="radio"
                        name="payment_method"
                        value={item.value}
                        checked={method === item.value}
                        onChange={() => {
                          setMethod(item.value);
                          setPayErrors({});
                        }}
                      />
                      <span className={styles.choiceBody}>
                        <span className={styles.choiceTitle}>{item.title}</span>
                        <span className={styles.choiceText}>
                          {item.value === "Wallet" ? `Balance ${formatEGP(wallet)}` : item.text}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {method === "Card" &&
                (usableCards.length === 0 ? (
                  <StatusBanner tone="info" title="You have no saved card that is still valid.">
                    <div className={styles.bannerActions}>
                      <Link href="/customer/cards" className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}>
                        Save a card
                      </Link>
                    </div>
                  </StatusBanner>
                ) : (
                  <Field
                    label="Card"
                    name="card"
                    type="select"
                    value={cardId}
                    onChange={(event) => {
                      setCardId(event.target.value);
                      setPayErrors({});
                    }}
                    error={payErrors.card}
                    placeholder="Choose a card"
                    options={usableCards.map((card) => ({
                      value: String(card.card_id),
                      label: `${cardLabel(card)} (exp. ${formatDate(card.expiration_date)})`,
                    }))}
                    required
                  />
                ))}

              {method === "Wallet" && preview && Number(preview.total) > wallet && (
                <p className={styles.errorText}>
                  Your wallet balance ({formatEGP(wallet)}) is less than the total. Choose Cash or Card.
                </p>
              )}

              <Field
                label="Voucher"
                name="voucher"
                type="select"
                value={voucherId}
                onChange={handleVoucher}
                placeholder={vouchers.length ? "No voucher" : "You have no vouchers"}
                options={vouchers.map((voucher) => ({
                  value: String(voucher.voucher_id),
                  label: voucherLabel(voucher),
                }))}
                hint="Optional. The discount is calculated on the products total."
                disabled={vouchers.length === 0}
              />

              {previewError && <StatusBanner tone="error">{previewError}</StatusBanner>}
              <Summary preview={preview} />

              <button
                type="submit"
                className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`}
                disabled={busy === "preview" || unavailable.length > 0 || (method === "Card" && usableCards.length === 0)}
              >
                {busy === "preview" ? "Calculating…" : "Review and place order"}
              </button>
            </form>
          </section>
        </div>
      )}

      <CustomerModal
        open={confirming && Boolean(preview)}
        onClose={() => busy !== "checkout" && setConfirming(false)}
        title="Confirm your order"
        description="Here is how your total is built. Nothing is charged until you confirm."
      >
        {preview && (
          <div className={styles.stack}>
            {preview.businesses.map((business) => (
              <div className={own.breakdownBusiness} key={business.business_id}>
                <p className={own.breakdownTitle}>{business.business_name}</p>
                <div className={own.summary}>
                  {business.items.map((item) => (
                    <div className={own.summaryRow} key={item.product_id}>
                      <span>
                        {item.quantity} × {item.product_name}
                      </span>
                      <strong>{formatEGP(item.line_total)}</strong>
                    </div>
                  ))}
                  <div className={own.summaryRow}>
                    <span>Delivery fee</span>
                    <strong>{formatEGP(business.delivery_fee)}</strong>
                  </div>
                  <div className={own.summaryRow}>
                    <span>From this business</span>
                    <strong>{formatEGP(business.total)}</strong>
                  </div>
                </div>
              </div>
            ))}

            <Summary preview={preview} />

            <p className={styles.muted}>
              Paying by <strong>{method}</strong>
              {method === "Card" && cardId
                ? ` with ${cardLabel(cards.find((card) => String(card.card_id) === cardId))}`
                : ""}
              {voucherId
                ? ` · voucher ${vouchers.find((voucher) => String(voucher.voucher_id) === voucherId)?.promo_code}`
                : ""}
              .
            </p>
          </div>
        )}
        <div className={styles.modalFooter}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={() => setConfirming(false)}
            disabled={busy === "checkout"}
          >
            Back to cart
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={handleCheckout}
            disabled={busy === "checkout"}
          >
            {busy === "checkout" ? "Placing order…" : `Place order · ${formatEGP(preview?.total)}`}
          </button>
        </div>
      </CustomerModal>
    </>
  );
}
