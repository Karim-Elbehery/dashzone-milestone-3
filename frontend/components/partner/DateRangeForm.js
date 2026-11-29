"use client";

import Field from "@/components/partner/Field";
import styles from "@/app/partner/partner.module.css";

const PRESETS = [
  { days: 7, label: "Last 7 days" },
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
];

export default function DateRangeForm({
  from,
  to,
  onChange,
  onApply,
  onPreset,
  activePreset,
  loading = false,
  error = null,
}) {
  return (
    <form
      className={styles.rangeCard}
      onSubmit={(event) => {
        event.preventDefault();
        onApply();
      }}
    >
      <div className={styles.rangeFields}>
        <Field
          label="From"
          name="from"
          type="date"
          value={from}
          onChange={(event) => onChange("from", event.target.value)}
          max={to || undefined}
        />
        <Field
          label="To"
          name="to"
          type="date"
          value={to}
          onChange={(event) => onChange("to", event.target.value)}
          min={from || undefined}
        />
      </div>

      <div className={styles.rangeActions}>
        <button
          type="submit"
          className={`${styles.btn} ${styles.btnPrimary}`}
          disabled={loading}
        >
          {loading ? "Updating…" : "Apply"}
        </button>
      </div>

      <div className={styles.rangePresets}>
        <span className={styles.rangePresetLabel}>Quick range</span>
        {PRESETS.map((preset) => (
          <button
            key={preset.days}
            type="button"
            className={`${styles.presetButton} ${
              activePreset === preset.days ? styles.presetButtonActive : ""
            }`}
            onClick={() => onPreset(preset.days)}
            disabled={loading}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {error && <p className={styles.rangeError}>{error}</p>}
    </form>
  );
}
