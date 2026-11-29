import styles from "@/app/partner/partner.module.css";

export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className={styles.pageHeader}>
      <div className={styles.pageTitleGroup}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1 className={styles.pageTitle}>{title}</h1>
        {description && <p className={styles.pageLead}>{description}</p>}
      </div>
      {actions && <div className={styles.pageActions}>{actions}</div>}
    </header>
  );
}
