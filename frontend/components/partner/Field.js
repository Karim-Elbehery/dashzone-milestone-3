"use client";

import { useId, useState } from "react";
import styles from "@/app/partner/partner.module.css";

export default function Field({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  hint,
  required = false,
  options = [],
  suggestions = [],
  placeholder,
  rows = 4,
  className = "",
  id,
  ...rest
}) {
  const generated = useId();
  const fieldId = id || name || `field-${generated}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const [revealed, setRevealed] = useState(false);

  const labelNode = (
    <label className={styles.label} htmlFor={fieldId}>
      {label}
      {required && (
        <span className={styles.req} aria-hidden="true">
          {" "}
          *
        </span>
      )}
      {required && <span className="dz-sr"> (required)</span>}
    </label>
  );

  const messageNode = (
    <>
      {hint && (
        <p className={styles.hint} id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className={styles.errorText} id={errorId}>
          {error}
        </p>
      )}
    </>
  );

  if (type === "checkbox") {
    return (
      <div className={`${styles.field} ${className}`}>
        <label className={styles.checkRow} htmlFor={fieldId}>
          <input
            id={fieldId}
            name={name}
            type="checkbox"
            checked={Boolean(value)}
            onChange={onChange}
            className={styles.checkBox}
            aria-invalid={error ? "true" : undefined}
            aria-describedby={describedBy}
            {...rest}
          />
          <span>
            <span className={styles.checkLabel}>
              {label}
              {required && (
                <span className={styles.req} aria-hidden="true">
                  {" "}
                  *
                </span>
              )}
            </span>
            {hint && (
              <span className={styles.checkHint} id={hintId}>
                {hint}
              </span>
            )}
          </span>
        </label>
        {error && (
          <p className={styles.errorText} id={errorId}>
            {error}
          </p>
        )}
      </div>
    );
  }

  const common = {
    id: fieldId,
    name,
    value: value ?? "",
    onChange,
    "aria-invalid": error ? "true" : undefined,
    "aria-describedby": describedBy,
    ...rest,
  };

  if (type === "select") {
    return (
      <div className={`${styles.field} ${className}`}>
        {labelNode}
        <select {...common} className={styles.select}>
          <option value="">{placeholder || "Choose one"}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {messageNode}
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div className={`${styles.field} ${className}`}>
        {labelNode}
        <textarea {...common} rows={rows} className={styles.textarea} />
        {messageNode}
      </div>
    );
  }

  const inputType = type === "password" && revealed ? "text" : type;
  const listId = suggestions.length > 0 ? `${fieldId}-suggestions` : undefined;

  return (
    <div className={`${styles.field} ${className}`}>
      {labelNode}
      <div className={type === "password" ? styles.passwordWrap : undefined}>
        <input
          {...common}
          type={inputType}
          className={styles.input}
          list={listId || rest.list}
          placeholder={placeholder}
        />
        {type === "password" && (
          <button
            type="button"
            className={styles.passwordToggle}
            onClick={() => setRevealed((current) => !current)}
            aria-pressed={revealed}
            aria-label={revealed ? "Hide password" : "Show password"}
          >
            {revealed ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {listId && (
        <datalist id={listId}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
      {messageNode}
    </div>
  );
}
