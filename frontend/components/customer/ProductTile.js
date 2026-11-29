"use client";

import { useState } from "react";
import AddToCartForm from "@/components/customer/AddToCartForm";
import FavoriteButton from "@/components/customer/FavoriteButton";
import { formatEGP } from "@/lib/format";
import styles from "@/app/partner/partner.module.css";
import own from "@/app/customer/customer.module.css";

// One product: name, business, category, price (with the old price when it
// is discounted), a favorite heart, and Add to cart.
export default function ProductTile({
  product,
  showBusiness = true,
  orderable = true,
  onFavoriteChange,
  onMessage,
}) {
  const [adding, setAdding] = useState(false);
  const finalPrice =
    product.final_price ??
    (product.price !== undefined
      ? Number(product.price) - Number(product.discount_amount || 0)
      : null);
  const discounted = Number(product.discount_amount || 0) > 0;

  return (
    <article className={own.productTile}>
      <div className={own.productTop}>
        <div>
          <h3 className={own.productTitle}>{product.product_name}</h3>
          <p className={own.productSub}>
            {[showBusiness ? product.business_name : null, product.category]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <FavoriteButton
          itemId={product.product_id}
          itemType="Product"
          itemName={product.product_name}
          initial={product.is_favorite ?? false}
          onChange={(next, message) => {
            onFavoriteChange?.(product, next);
            onMessage?.({ tone: "success", text: message });
          }}
          onError={(message) => onMessage?.({ tone: "error", text: message })}
        />
      </div>

      {product.description && <p className={own.productSub}>{product.description}</p>}

      <div className={own.productFoot}>
        {finalPrice !== null ? (
          <span className={own.price}>
            {formatEGP(finalPrice)}
            {discounted && <span className={own.priceOld}>{formatEGP(product.price)}</span>}
          </span>
        ) : (
          <span />
        )}
        {orderable ? (
          <button
            type="button"
            className={`${styles.btn} ${adding ? styles.btnGhost : styles.btnSecondary} ${styles.btnSmall}`}
            onClick={() => setAdding((current) => !current)}
            aria-expanded={adding}
          >
            {adding ? "Close" : "Add"}
          </button>
        ) : (
          <span className={own.tag}>Not available now</span>
        )}
      </div>

      {adding && orderable && (
        <AddToCartForm productId={product.product_id} productName={product.product_name} />
      )}
    </article>
  );
}
