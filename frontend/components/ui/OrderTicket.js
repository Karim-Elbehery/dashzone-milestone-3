import s from "./ticket.module.css";

/**
 * An order ticket, the product's signature: a mono number, line items, a perforated edge and
 * the order's stage. Used on the landing page and the sign-in screens.
 */
export default function OrderTicket({
  number,
  status,
  statusTone = "neutral",
  title,
  meta,
  lines = [],
  total,
  stages,
  stage = 0,
  note,
  className = "",
}) {
  return (
    <article className={`${s.ticket} ${className}`}>
      <header className={s.head}>
        <span className={s.number}>{number}</span>
        {status && (
          <span className={s.status} data-tone={statusTone}>
            {status}
          </span>
        )}
      </header>

      {title && <p className={s.title}>{title}</p>}
      {meta && <p className={s.meta}>{meta}</p>}

      {lines.length > 0 && (
        <dl className={s.lines}>
          {lines.map((line) => (
            <div className={s.line} key={line.label} data-flag={line.flag ? "true" : undefined}>
              <dt>
                {line.qty && <span className={s.qty}>{line.qty}×</span>}
                {line.label}
                {line.sub && <span className={s.sub}>{line.sub}</span>}
              </dt>
              <dd>{line.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className={s.tear} aria-hidden="true" />

      {total && (
        <div className={s.total}>
          <span>{total.label}</span>
          <strong>{total.value}</strong>
        </div>
      )}

      {stages && (
        <ol className={s.stages} aria-label={`Stage: ${stages[stage]}`}>
          {stages.map((name, index) => (
            <li
              key={name}
              className={index < stage ? s.done : index === stage ? s.now : undefined}
              data-now={index === stage ? "" : undefined}
            >
              {name}
            </li>
          ))}
        </ol>
      )}

      {note && <p className={s.note}>{note}</p>}
    </article>
  );
}
