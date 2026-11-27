"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../lib/api";
import styles from "./partner.module.css";

export default function PartnerHomePage() {
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const result = await apiFetch("/auth/me");
      if (cancelled) return;

      if (result.status === 0) {
        setError(result.message); // backend unreachable: do not bounce to login
        return;
      }
      // Not signed in (401), or signed in as another user type: go to login.
      if (!result.ok || result.data?.user_type !== "partner") {
        router.replace("/partner/login");
        return;
      }
      setMe(result.data);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleLogout() {
    await apiFetch("/auth/logout", { method: "POST" });
    router.push("/partner/login");
  }

  if (error) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <div
            role="alert"
            className={`${styles.banner} ${styles.bannerError}`}
          >
            {error}
          </div>
        </div>
      </main>
    );
  }

  if (!me) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>Loading...</div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Partner home</h1>
        <p className={styles.subtitle}>Signed in as {me.username}</p>
        <p>
          {me.profile
            ? `Your business: ${me.name} (${me.profile.status})`
            : "You have not registered a business yet."}
        </p>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={handleLogout}
        >
          Log out
        </button>
      </div>
    </main>
  );
}
