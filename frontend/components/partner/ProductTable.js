import { formatEGP } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";

function AvailabilityBadge({ available }) {
  return (
    <span
      className={`${styles.badge} ${
        available ? styles.badgeActive : styles.badgeNeutral
      }`}
    >
      <span className={styles.badgeDot} aria-hidden="true" />
      {available ? "Available" : "Unavailable"}
    </span>
  );
}

function Price({ product }) {
  const discount = Number(product.discount_amount || 0);

  return (
    <div className={styles.priceStack}>
      {discount > 0 && (
        <span className={styles.priceOriginal}>{formatEGP(product.price)}</span>
      )}
      <span className={styles.priceFinal}>{formatEGP(product.final_price)}</span>
    </div>
  );
}

function Actions({
  product,
  businessStatus,
  busy,
  onEdit,
  onToggle,
  onPromotion,
}) {
  const canManage = businessStatus === "Active" || businessStatus === "Pending";
  const canDeactivate = canManage || businessStatus === "Suspended";
  const toggleAllowed = product.is_available ? canDeactivate : canManage;

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
        onClick={() => onEdit(product)}
        disabled={!canManage || busy}
        title={!canManage ? "This product cannot be edited in the current business state." : undefined}
      >
        Edit
      </button>
      <button
        type="button"
        className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
        onClick={() => onToggle(product)}
        disabled={!toggleAllowed || busy}
        title={
          !toggleAllowed
            ? product.is_available
              ? "This product cannot be deactivated in the current business state."
              : "Your business is Suspended, so this product cannot be made available."
            : undefined
        }
      >
        {busy
          ? "Working…"
          : product.is_available
            ? "Deactivate"
            : "Reactivate"}
      </button>
      <button
        type="button"
        className={`${styles.btn} ${styles.btnGhost} ${styles.btnSmall}`}
        onClick={() => onPromotion(product)}
        disabled={!canManage || busy}
        title={!canManage ? "Discounts cannot be changed in the current business state." : undefined}
      >
        {Number(product.discount_amount) > 0 ? "Edit discount" : "Set discount"}
      </button>
    </div>
  );
}

export default function ProductTable({
  products,
  businessStatus,
  busyId,
  onEdit,
  onToggle,
  onPromotion,
}) {
  return (
    <>
      <div className={`${styles.tableWrap} ${styles.tableDesktop}`}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Category</th>
              <th scope="col" className={styles.num}>
                Price
              </th>
              <th scope="col" className={styles.num}>
                Discount
              </th>
              <th scope="col" className={styles.num}>
                Final price
              </th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="dz-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const discount = Number(product.discount_amount || 0);
              return (
                <tr key={product.product_id}>
                  <td>
                    <div className={styles.productCell}>
                      <span className={styles.productName}>
                        {product.product_name}
                      </span>
                      {product.description && (
                        <span className={styles.productDesc}>
                          {product.description}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td className={styles.num}>{formatEGP(product.price)}</td>
                  <td className={styles.num}>
                    {discount > 0 ? (
                      <span className={styles.discountBadge}>
                        −{formatEGP(discount)}
                      </span>
                    ) : (
                      <span className={styles.muted}>—</span>
                    )}
                  </td>
                  <td className={styles.num}>
                    <Price product={product} />
                  </td>
                  <td>
                    <AvailabilityBadge available={product.is_available} />
                  </td>
                  <td>
                    <Actions
                      product={product}
                      businessStatus={businessStatus}
                      busy={busyId === product.product_id}
                      onEdit={onEdit}
                      onToggle={onToggle}
                      onPromotion={onPromotion}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.productCards}>
        {products.map((product) => {
          const discount = Number(product.discount_amount || 0);
          return (
            <article className={styles.productCard} key={product.product_id}>
              <div className={styles.productCardTop}>
                <div>
                  <p className={styles.productName}>{product.product_name}</p>
                  <p className={styles.productDesc}>{product.category}</p>
                </div>
                <AvailabilityBadge available={product.is_available} />
              </div>

              {product.description && (
                <p className={styles.productDesc}>{product.description}</p>
              )}

              <div className={styles.productMeta}>
                <span>
                  Price <strong>{formatEGP(product.price)}</strong>
                </span>
                {discount > 0 && (
                  <span>
                    Discount <strong>−{formatEGP(discount)}</strong>
                  </span>
                )}
                <span>
                  Final <strong>{formatEGP(product.final_price)}</strong>
                </span>
              </div>

              <div className={styles.productActions}>
                <Actions
                  product={product}
                  businessStatus={businessStatus}
                  busy={busyId === product.product_id}
                  onEdit={onEdit}
                  onToggle={onToggle}
                  onPromotion={onPromotion}
                />
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
