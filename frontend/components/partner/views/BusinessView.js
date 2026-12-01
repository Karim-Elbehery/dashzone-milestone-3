"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import BusinessDetailsCard from "@/components/partner/BusinessDetailsCard";
import BusinessEditForm from "@/components/partner/BusinessEditForm";
import BusinessRegistrationForm from "@/components/partner/BusinessRegistrationForm";
import Icon from "@/components/partner/Icon";
import LoadingBlock from "@/components/partner/LoadingBlock";
import Modal from "@/components/partner/Modal";
import PageHeader from "@/components/partner/PageHeader";
import { usePartnerSession } from "@/components/partner/PartnerSession";
import StatusBanner from "@/components/partner/StatusBanner";
import {
  getMyBusiness,
  getZones,
  registerBusiness,
  updateBusiness,
} from "@/lib/partner-api";
import styles from "@/app/ui.module.css";

export default function BusinessView() {
  const router = useRouter();
  const { refreshSide } = usePartnerSession();
  const [view, setView] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingRegistration, setPendingRegistration] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formVersion, setFormVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [business, zones] = await Promise.all([getMyBusiness(), getZones()]);
      if (cancelled) return;

      if (business.status === 401 || zones.status === 401) {
        router.replace("/partner/login");
        return;
      }

      if (business.status === 0 || business.status >= 500) {
        setView({ status: "error", message: business.message });
        return;
      }

      if (!business.ok) {
        setView({ status: "error", message: business.message });
        return;
      }

      setView({
        status: "ready",
        business: business.data,
        zones: zones.ok ? zones.data || [] : [],
        zonesError: zones.ok ? null : zones.message,
      });
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  async function refreshBusiness() {
    refreshSide?.();
    const result = await getMyBusiness();
    if (result.status === 401) {
      router.replace("/partner/login");
      return;
    }
    if (result.ok) {
      setView((current) => ({ ...current, business: result.data }));
    } else {
      setBanner({ tone: "error", title: "Could not refresh the details.", text: result.message });
    }
  }

  async function sendRegistration(payload) {
    setSubmitting(true);
    const result = await registerBusiness(payload);
    setSubmitting(false);

    if (result.status === 401) {
      router.replace("/partner/login");
      return;
    }

    if (result.ok) {
      setBanner({
        tone: "success",
        title: "Business registered.",
        text: result.message,
      });
      setConfirmOpen(false);
      setPendingRegistration(null);
      await refreshBusiness();
      return;
    }

    setBanner({
      tone: "error",
      title: "Could not register the business.",
      text: result.message,
    });
    setConfirmOpen(false);
    setPendingRegistration(null);
  }

  function handleRegistrationSubmit(payload) {
    if (view.business?.status === "Rejected") {
      setPendingRegistration(payload);
      setConfirmOpen(true);
      return;
    }

    sendRegistration(payload);
  }

  async function handleUpdate(payload) {
    setSubmitting(true);
    const result = await updateBusiness(payload);
    setSubmitting(false);

    if (result.status === 401) {
      router.replace("/partner/login");
      return;
    }

    if (result.ok) {
      setBanner({
        tone: "success",
        title: "Details updated.",
        text: result.message,
      });
      await refreshBusiness();
      setFormVersion((current) => current + 1);
      return;
    }

    setBanner({
      tone: "error",
      title: "Could not update the details.",
      text: result.message,
    });
  }

  if (view.status === "loading") {
    return (
      <>
        <PageHeader
          title="My business"
          description="Your storefront details, hours and contact information."
        />
        <LoadingBlock variant="page" />
      </>
    );
  }

  if (view.status === "error") {
    return (
      <>
        <PageHeader
          title="My business"
          description="Your storefront details, hours and contact information."
        />
        <StatusBanner tone="error" title="Could not load your business.">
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

  const { business, zones, zonesError } = view;
  const isRejected = business?.status === "Rejected";

  return (
    <>
      <PageHeader
        title="My business"
        description="Your storefront details, hours and contact information."
      />

      {banner && (
        <StatusBanner
          tone={banner.tone}
          title={banner.title}
          onDismiss={() => setBanner(null)}
        >
          {banner.text}
        </StatusBanner>
      )}

      {business?.status === "Pending" && (
        <StatusBanner
          tone="warning"
          title="Your business is waiting for admin approval."
        >
          Details can still be corrected while the review is pending. Products
          go live after approval.
        </StatusBanner>
      )}

      {business?.status === "Active" && (
        <StatusBanner tone="success" title="Your business is live.">
          Customers can find your business and order your available products.
        </StatusBanner>
      )}

      {business?.status === "Suspended" && (
        <StatusBanner tone="error" title="Your business is suspended.">
          <p>{business.suspension_reason}</p>
          <p>
            You can view details, change hours or website, and add a phone
            number. Products that are already available can be deactivated, but
            no product can be added or made available.
          </p>
        </StatusBanner>
      )}

      {isRejected && (
        <StatusBanner tone="error" title="Your business was rejected.">
          <p>{business.suspension_reason || "The details did not pass review."}</p>
          <p>
            Register again with corrected details. This resubmits the business
            for approval.
          </p>
        </StatusBanner>
      )}

      {zonesError && (
        <StatusBanner tone="warning" title="Zones could not be loaded.">
          <p>{zonesError} Registration needs a zone.</p>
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
      )}

      {!business && (
        <div className={styles.card}>
          <h2 className={styles.onboardingTitle}>Register your business</h2>
          <p className={styles.onboardingText}>
            These details are shown to customers. An admin reviews the business
            before it goes live. Fields marked * are required.
          </p>
          <div className={styles.formBlock}>
            <BusinessRegistrationForm
              zones={zones}
              submitting={submitting}
              onSubmit={handleRegistrationSubmit}
            />
          </div>
        </div>
      )}

      {business && (
        <div className={styles.stack}>
          <BusinessDetailsCard business={business} />

          {isRejected ? (
            <div className={styles.card}>
              <div className={styles.formSection}>
                <h2 className={styles.sectionTitle}>Register again</h2>
                <p className={styles.formSectionText}>
                  This replaces the current details and phone numbers, then
                  sends the business back for approval.
                </p>
              </div>
              <div className={styles.formBlock}>
                <BusinessRegistrationForm
                  business={business}
                  zones={zones}
                  mode="reregister"
                  submitting={submitting}
                  onSubmit={handleRegistrationSubmit}
                />
              </div>
            </div>
          ) : (
            <div className={styles.card}>
              <div className={styles.formSection}>
                <h2 className={styles.sectionTitle}>Edit details</h2>
                <p className={styles.formSectionText}>
                  Hours, website and phone numbers can be changed. Other
                  details stay fixed.
                </p>
              </div>
              <div className={styles.formBlock}>
                <BusinessEditForm
                  key={`${business.business_id}-${formVersion}`}
                  business={business}
                  submitting={submitting}
                  onSubmit={handleUpdate}
                />
              </div>
            </div>
          )}
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => {
          if (!submitting) setConfirmOpen(false);
        }}
        title="Register this business again?"
        description="This will resubmit your business for approval and replace its current details and phone numbers."
      >
        <div className={styles.modalFooter}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={() => setConfirmOpen(false)}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={() => sendRegistration(pendingRegistration)}
            disabled={submitting || !pendingRegistration}
          >
            {submitting ? "Submitting…" : "Register again"}
          </button>
        </div>
      </Modal>
    </>
  );
}
