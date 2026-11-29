import styles from "@/app/partner/partner.module.css";

export default function PhoneList({ phones = [] }) {
  if (!phones.length) {
    return <p className={styles.phoneEmpty}>No phone number saved yet.</p>;
  }

  return (
    <div className={styles.phoneList}>
      {phones.map((phone) => (
        <span className={styles.phoneChip} key={phone}>
          {phone}
        </span>
      ))}
    </div>
  );
}
