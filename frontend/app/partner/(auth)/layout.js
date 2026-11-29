import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import styles from "@/app/partner/partner.module.css";

export const metadata = {
  title: "Partner",
};

export default function PartnerAuthLayout({ children }) {
  return (
    <div className={styles.authPage}>
      <Link href="/" className={styles.authBrand}>
        <BrandMark size={32} className={styles.mark} />
        <span className={styles.authBrandText}>
          <span className={styles.authBrandName}>DashZone</span>
          <span className={styles.authBrandSub}>Partner</span>
        </span>
      </Link>

      {children}

      <p className={styles.authFootNote}>
        <Link href="/">Back to start</Link> · Team 117
      </p>
    </div>
  );
}
