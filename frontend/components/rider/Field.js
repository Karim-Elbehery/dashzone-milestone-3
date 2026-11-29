import styles from "@/app/rider/rider.module.css";

export default function Field({
  label,
  error,
  hint,
  className = "",
  as = "input",
  children,
  ...props
}) {
  const id = props.id || props.name;
  const helpId = `${id}-help`;
  const Component = as;

  return (
    <label className={`${styles.field} ${className}`} htmlFor={id}>
      <span className={styles.fieldLabel}>
        {label}
        {props.required && <span aria-hidden="true"> *</span>}
      </span>
      {Component === "select" ? (
        <select
          {...props}
          id={id}
          className={`${styles.input} ${error ? styles.inputError : ""}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? helpId : undefined}
        >
          {children}
        </select>
      ) : (
        <input
          {...props}
          id={id}
          className={`${styles.input} ${error ? styles.inputError : ""}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? helpId : undefined}
        />
      )}
      {(error || hint) && (
        <span
          id={helpId}
          className={error ? styles.fieldError : styles.fieldHint}
        >
          {error || hint}
        </span>
      )}
    </label>
  );
}
