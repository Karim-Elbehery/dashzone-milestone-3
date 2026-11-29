"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDialog from "@/components/customer/ConfirmDialog";
import CustomerIcon from "@/components/customer/CustomerIcon";
import CustomerModal from "@/components/customer/CustomerModal";
import { useCustomerSession } from "@/components/customer/CustomerSession";
import EmptyState from "@/components/partner/EmptyState";
import Field from "@/components/partner/Field";
import LoadingBlock from "@/components/partner/LoadingBlock";
import PageHeader from "@/components/partner/PageHeader";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  activateAddress,
  addAddress,
  deleteAddress,
  getAddresses,
  getZones,
  updateAddress,
} from "@/lib/customer-api";
import { validateAddress } from "@/lib/customer-validation";
import { formatEGP } from "@/lib/format";
import { hasErrors } from "@/lib/validation";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

function zoneOptions(zones) {
  return zones.map((zone) => ({
    value: String(zone.zone_id),
    label: `${zone.zone_name} — delivery ${formatEGP(zone.delivery_fee)}`,
  }));
}

function AddressForm({ zones, initial, submitLabel, busyLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial || { description: "", zone_id: "" },
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateAddress(form);
    setErrors(found);
    if (hasErrors(found)) return;
    setBusy(true);
    const done = await onSubmit(form.description.trim(), Number(form.zone_id));
    setBusy(false);
    if (done && !initial) setForm({ description: "", zone_id: "" });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.formGrid}>
        <Field
          label="Address"
          name="description"
          value={form.description}
          onChange={handleChange}
          error={errors.description}
          maxLength={150}
          placeholder="e.g. Street 9, Building 12, Apartment 4"
          className={styles.fieldFull}
          required
        />
        <Field
          label="Zone"
          name="zone_id"
          type="select"
          value={form.zone_id}
          onChange={handleChange}
          error={errors.zone_id}
          options={zoneOptions(zones)}
          placeholder="Choose a zone"
          hint="Businesses in this zone deliver to this address."
          className={styles.fieldFull}
          required
        />
      </div>
      <div className={styles.formActions}>
        {onCancel && (
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
        )}
        <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={busy}>
          {busy ? busyLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

// 3.5b: add, edit or delete an address, and choose the active one.
export default function AddressesView() {
  const router = useRouter();
  const { refresh, refreshCart } = useCustomerSession();
  const [view, setView] = useState({ status: "loading" });
  const [banner, setBanner] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [addresses, zones] = await Promise.all([getAddresses(), getZones()]);
      if (cancelled) return;
      if (addresses.status === 401) {
        router.replace("/customer/login");
        return;
      }
      if (!addresses.ok || !zones.ok) {
        setView({ status: "error", message: addresses.ok ? zones.message : addresses.message });
        return;
      }
      setView({ status: "ready", addresses: addresses.data || [], zones: zones.data || [] });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  function applyResult(result) {
    setBanner({ tone: result.ok ? "success" : "error", text: result.message });
    if (result.ok && Array.isArray(result.data)) {
      setView((current) => ({ ...current, addresses: result.data }));
      refresh();
      refreshCart();
    }
    return result.ok;
  }

  async function handleAdd(description, zoneId) {
    return applyResult(await addAddress(description, zoneId));
  }

  async function handleEdit(description, zoneId) {
    const ok = applyResult(await updateAddress(editing.address_id, description, zoneId));
    if (ok) setEditing(null);
    return ok;
  }

  async function handleActivate(address) {
    setBusyId(address.address_id);
    applyResult(await activateAddress(address.address_id));
    setBusyId(null);
  }

  async function handleDelete() {
    setBusyId(deleting.address_id);
    applyResult(await deleteAddress(deleting.address_id));
    setBusyId(null);
    setDeleting(null);
  }

  const header = (
    <PageHeader
      eyebrow="Customer"
      title="My addresses"
      description="We deliver to your active address. Your cart and the businesses you see follow it."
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
        <StatusBanner tone="error" title="Could not load your addresses.">
          {view.message}
        </StatusBanner>
      </>
    );
  }

  const addresses = [...view.addresses].sort(
    (a, b) => Number(b.is_active) - Number(a.is_active) || a.address_id - b.address_id,
  );

  return (
    <>
      {header}

      {banner && (
        <StatusBanner tone={banner.tone} onDismiss={() => setBanner(null)}>
          {banner.text}
        </StatusBanner>
      )}

      <div className={`${own.twoCol} ${styles.section}`}>
        <section aria-labelledby="list-heading">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle} id="list-heading">
              Saved addresses
            </h2>
          </div>
          {addresses.length === 0 ? (
            <EmptyState title="You have no addresses yet.">
              Add your first address. It becomes your active address.
            </EmptyState>
          ) : (
            <ul className={own.list}>
              {addresses.map((address) => {
                const active = Boolean(address.is_active);
                return (
                  <li
                    key={address.address_id}
                    className={`${own.listItem} ${active ? own.listItemActive : ""}`}
                  >
                    <div className={own.listMain}>
                      <span className={own.listIcon}>
                        <CustomerIcon name="pin" size={20} />
                      </span>
                      <div>
                        <p className={own.listTitle}>{address.description}</p>
                        <p className={own.listMeta}>{address.zone_name}</p>
                      </div>
                    </div>
                    <div className={own.inlineActions}>
                      {active ? (
                        <span className={`${own.tag} ${own.tagAction}`}>Active address</span>
                      ) : (
                        <button
                          type="button"
                          className={`${styles.btn} ${styles.btnSecondary} ${styles.btnSmall}`}
                          onClick={() => handleActivate(address)}
                          disabled={busyId === address.address_id}
                        >
                          {busyId === address.address_id ? "Switching…" : "Make active"}
                        </button>
                      )}
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
                        onClick={() => setEditing(address)}
                        aria-label={`Edit ${address.description}`}
                      >
                        <CustomerIcon name="edit" size={17} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
                        onClick={() => setDeleting(address)}
                        aria-label={`Delete ${address.description}`}
                      >
                        <CustomerIcon name="trash" size={17} />
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={`${styles.card} ${own.sticky}`} aria-labelledby="add-heading">
          <h2 className={styles.sectionTitle} id="add-heading">
            Add an address
          </h2>
          <p className={styles.sectionText} style={{ marginBottom: 16 }}>
            {addresses.length === 0
              ? "Your first address becomes your active address."
              : "Make it active afterwards to order to it."}
          </p>
          <AddressForm
            zones={view.zones}
            submitLabel="Add address"
            busyLabel="Adding…"
            onSubmit={handleAdd}
          />
        </section>
      </div>

      <CustomerModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Edit address"
        description="You cannot change an address while an order to it is on the way."
      >
        {editing && (
          <AddressForm
            zones={view.zones}
            initial={{ description: editing.description, zone_id: String(editing.zone_id) }}
            submitLabel="Save changes"
            busyLabel="Saving…"
            onSubmit={handleEdit}
            onCancel={() => setEditing(null)}
          />
        )}
      </CustomerModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this address?"
        danger
        confirmLabel="Delete address"
        busyLabel="Deleting…"
        busy={Boolean(deleting) && busyId === deleting?.address_id}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      >
        <p>
          <strong>{deleting?.description}</strong> ({deleting?.zone_name}) will be
          removed for good. This cannot be undone.
        </p>
        {Boolean(deleting?.is_active) && (
          <p>It is your active address, so your oldest other address becomes active.</p>
        )}
        <p className={styles.muted}>
          An address that a cart or an order uses cannot be deleted.
        </p>
      </ConfirmDialog>
    </>
  );
}
