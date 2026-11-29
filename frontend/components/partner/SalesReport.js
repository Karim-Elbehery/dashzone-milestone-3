import { formatEGP, formatNumber } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";

function SortHeader({ label, sortKey, sort, onSort, numeric = false }) {
  const active = sort.key === sortKey;
  const ariaSort = active
    ? sort.direction === "asc"
      ? "ascending"
      : "descending"
    : "none";

  return (
    <th scope="col" className={numeric ? styles.num : undefined} aria-sort={ariaSort}>
      <button
        type="button"
        className={`${styles.sortButton} ${active ? styles.sortButtonActive : ""}`}
        onClick={() => onSort(sortKey)}
      >
        {label}
        {active && (
          <span aria-hidden="true">{sort.direction === "asc" ? "↑" : "↓"}</span>
        )}
      </button>
    </th>
  );
}

export default function SalesReport({ sales, sort, onSort }) {
  const maxRevenue = Math.max(
    ...sales.map((row) => Number(row.revenue_per_product || 0)),
    0,
  );

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <SortHeader
              label="Product"
              sortKey="name"
              sort={sort}
              onSort={onSort}
            />
            <SortHeader
              label="Units sold"
              sortKey="units"
              sort={sort}
              onSort={onSort}
              numeric
            />
            <SortHeader
              label="Revenue"
              sortKey="revenue"
              sort={sort}
              onSort={onSort}
              numeric
            />
          </tr>
        </thead>
        <tbody>
          {sales.map((row) => {
            const revenue = Number(row.revenue_per_product || 0);
            const width = maxRevenue > 0 ? (revenue / maxRevenue) * 100 : 0;

            return (
              <tr key={row.product_id}>
                <td>
                  <div className={styles.productCell}>
                    <span className={styles.productName}>
                      {row.product_name}
                    </span>
                    <span className={styles.barCell} aria-hidden="true">
                      <span className={styles.barTrack}>
                        <span
                          className={styles.barFill}
                          style={{ width: `${width}%` }}
                        />
                      </span>
                    </span>
                  </div>
                </td>
                <td className={styles.num}>{formatNumber(row.units_sold)}</td>
                <td className={styles.num}>{formatEGP(revenue)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
