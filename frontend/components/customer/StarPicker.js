"use client";

import CustomerIcon from "@/components/customer/CustomerIcon";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// 1 to 5 stars, as a radio group so it works with the keyboard.
export default function StarPicker({ label, value, onChange, error, name }) {
  const errorId = error ? `${name}-error` : undefined;
  return (
    <fieldset className={styles.field} style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className={styles.label}>
        {label}
        <span className={styles.req} aria-hidden="true">
          {" "}
          *
        </span>
      </legend>
      <div className={own.starPicker} role="radiogroup" aria-describedby={errorId}>
        {[1, 2, 3, 4, 5].map((star) => {
          const on = Number(value) >= star;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={Number(value) === star}
              aria-label={`${star} ${star === 1 ? "star" : "stars"} — ${WORDS[star]}`}
              className={`${own.starButton} ${on ? own.starOn : ""}`}
              onClick={() => onChange(star)}
            >
              <CustomerIcon name="star" size={22} filled={on} />
            </button>
          );
        })}
      </div>
      <p className={styles.hint}>{value ? WORDS[value] : "Choose from 1 to 5 stars."}</p>
      {error && (
        <p className={styles.errorText} id={errorId}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
