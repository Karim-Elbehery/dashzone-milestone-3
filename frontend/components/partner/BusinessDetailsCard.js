import StatusBadge from "@/components/partner/StatusBadge";
import PhoneList from "@/components/partner/PhoneList";
import {
  formatHours,
  safeWebsiteUrl,
  websiteLabel,
} from "@/lib/format";
import styles from "@/app/partner/partner.module.css";

export default function BusinessDetailsCard({ business }) {
  const website = safeWebsiteUrl(business.link_website);
  const isRestaurant = business.business_type === "Restaurant";

  return (
    <div className={styles.card}>
      <div className={styles.detailsHead}>
        <div>
          <h2 className={styles.detailsTitle}>{business.business_name}</h2>
          <p className={styles.detailsSub}>
            {business.business_type}
            {business.zone_name && ` · ${business.zone_name}`}
          </p>
        </div>
        <StatusBadge status={business.status} />
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.detailItem}>
          <p className={styles.detailLabel}>Zone</p>
          <p className={styles.detailValue}>{business.zone_name || "—"}</p>
        </div>

        <div className={styles.detailItem}>
          <p className={styles.detailLabel}>Business type</p>
          <p className={styles.detailValue}>{business.business_type || "—"}</p>
        </div>

        {isRestaurant ? (
          <>
            <div className={styles.detailItem}>
              <p className={styles.detailLabel}>Cuisine type</p>
              <p className={styles.detailValue}>{business.cuisine_type || "—"}</p>
            </div>
            <div className={styles.detailItem}>
              <p className={styles.detailLabel}>Food category</p>
              <p className={styles.detailValue}>
                {business.food_category || "—"}
              </p>
            </div>
          </>
        ) : (
          <div className={styles.detailItem}>
            <p className={styles.detailLabel}>Pharmacy type</p>
            <p className={styles.detailValue}>
              {business.pharmacy_type || "—"}
            </p>
          </div>
        )}

        <div className={styles.detailItem}>
          <p className={styles.detailLabel}>Expected delivery time</p>
          <p className={styles.detailValue}>
            {business.expected_delivery_time} minutes
          </p>
        </div>

        <div className={styles.detailItem}>
          <p className={styles.detailLabel}>Opening hours</p>
          <p className={styles.detailValue}>
            {formatHours(business.opening_hour, business.closing_hour)}
          </p>
        </div>

        <div className={styles.detailItem}>
          <p className={styles.detailLabel}>Website</p>
          <p className={styles.detailValue}>
            {website ? (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                {websiteLabel(business.link_website)}
              </a>
            ) : (
              "—"
            )}
          </p>
        </div>

        <div className={`${styles.detailItem} ${styles.detailFull}`}>
          <p className={styles.detailLabel}>Description</p>
          <p className={styles.detailValue}>
            {business.description || "No description added."}
          </p>
        </div>

        <div className={`${styles.detailItem} ${styles.detailFull}`}>
          <p className={styles.detailLabel}>Phone numbers</p>
          <PhoneList phones={business.phones || []} />
        </div>
      </div>

      <p className={styles.detailNote}>
        Name, description, zone, business type and expected delivery time are
        fixed after registration. You can change the hours, website and phone
        numbers below.
      </p>
    </div>
  );
}
