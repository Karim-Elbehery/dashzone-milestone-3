"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CustomerIcon from "@/components/customer/CustomerIcon";
import EmptyState from "@/components/partner/EmptyState";
import Field from "@/components/partner/Field";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import { addCard, getCards } from "@/lib/customer-api";
import {
  digitsOnly,
  groupCardNumber,
  monthToLastDay,
  validateCard,
} from "@/lib/customer-validation";
import { formatDate, todayISO } from "@/lib/format";
import { hasErrors } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

const EMPTY = { card_no: "", card_holder_name: "", expiry_month: "" };

// 3.5c: save a card. Only the last 4 digits of a card are ever shown
// (h_MyCards returns only those), and the full number is never kept in the page
// after it is saved.
export default function CardsView() {
  const router = useRouter();
  const [view, setView] = useState({ status: "loading" });
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const result = await getCards();
      if (cancelled) return;
      if (result.status === 401) {
        router.replace("/customer/login");
        return;
      }
      if (!result.ok) {
        setView({ status: "error", message: result.message });
        return;
      }
      setView({ status: "ready", cards: result.data || [] });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;
    const next = name === "card_no" ? groupCardNumber(value) : value;
    setForm((current) => ({ ...current, [name]: next }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setBanner(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateCard(form);
    setErrors(found);
    if (hasErrors(found)) return;

    setBusy(true);
    const result = await addCard({
      card_no: digitsOnly(form.card_no),
      card_holder_name: form.card_holder_name.trim(),
      expiration_date: monthToLastDay(form.expiry_month),
    });
    setBusy(false);

    setBanner({ tone: result.ok ? "success" : "error", text: result.message });
    if (result.ok) {
      setForm(EMPTY);
      setView({ status: "ready", cards: result.data || [] });
    }
  }

  const header = (
    <PageHeader
      eyebrow="Customer"
      title="My cards"
      description="Save a card to pay with it at checkout. Only the last 4 digits are ever shown."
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
        <StatusBanner tone="error" title="Could not load your cards.">
          {view.message}
        </StatusBanner>
      </>
    );
  }

  const today = todayISO();

  return (
    <>
      {header}

      {banner && (
        <StatusBanner tone={banner.tone} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      <div className={`${own.twoCol} ${styles.section}`}>
        <section aria-labelledby="cards-heading">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle} id="cards-heading">
              Saved cards
            </h2>
          </div>
          {view.cards.length === 0 ? (
            <EmptyState title="No saved cards.">
              You can still pay with cash or your wallet balance.
            </EmptyState>
          ) : (
            <ul className={own.list}>
              {view.cards.map((card) => {
                const expired = String(card.expiration_date).slice(0, 10) < today;
                return (
                  <li key={card.card_id} className={own.listItem}>
                    <div className={own.listMain}>
                      <span className={own.listIcon}>
                        <CustomerIcon name="card" size={20} />
                      </span>
                      <div>
                        <p className={own.listTitle}>•••• •••• •••• {card.last_four_digits}</p>
                        <p className={own.listMeta}>{card.card_holder_name}</p>
                      </div>
                    </div>
                    <span className={`${own.tag} ${expired ? own.tagWarn : ""}`}>
                      {expired ? "Expired" : "Expires"} {formatDate(card.expiration_date)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={`${styles.card} ${own.sticky}`} aria-labelledby="add-card-heading">
          <h2 className={styles.sectionTitle} id="add-card-heading">
            Save a card
          </h2>
          <form className={styles.form} onSubmit={handleSubmit} noValidate style={{ marginTop: 16 }}>
            <Field
              label="Card number"
              name="card_no"
              value={form.card_no}
              onChange={handleChange}
              error={errors.card_no}
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              hint="16 digits."
              required
            />
            <Field
              label="Name on card"
              name="card_holder_name"
              value={form.card_holder_name}
              onChange={handleChange}
              error={errors.card_holder_name}
              autoComplete="cc-name"
              maxLength={100}
              required
            />
            <Field
              label="Expiry month"
              name="expiry_month"
              type="month"
              value={form.expiry_month}
              onChange={handleChange}
              error={errors.expiry_month}
              min={today.slice(0, 7)}
              autoComplete="cc-exp"
              hint="The card is valid until the end of this month."
              required
            />
            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary} ${styles.btnBlock}`}
              disabled={busy}
            >
              {busy ? "Saving…" : "Save card"}
            </button>
          </form>
        </section>
      </div>
    </>
  );
}
