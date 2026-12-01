import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import ThemeToggle from "@/components/ui/ThemeToggle";
import s from "./auth.module.css";

const ROLES = {
  customer: {
    label: "Customer",
    title: "Order from restaurants and pharmacies near you.",
    points: [
      ["search", "Search by name or browse a product category"],
      ["receipt", "See how every total is built before you pay"],
      ["truck", "Follow each part of an order to your door"],
    ],
    card: {
      icon: "truck",
      kicker: "Order on the way",
      title: "Koshary El Tahrir",
      meta: "Picked up · arriving in about 18 min",
      steps: ["Placed", "Preparing", "Picked up", "Delivered"],
      at: 2,
    },
  },
  partner: {
    label: "Partner",
    title: "Run your storefront on DashZone.",
    points: [
      ["shield", "Always see where your business stands"],
      ["tag", "Set prices, discounts and availability"],
      ["chart", "Sales and feedback for any period you pick"],
    ],
    card: {
      icon: "chart",
      kicker: "Revenue, last 30 days",
      title: "Top product: Koshary Large",
      meta: "Sorted by revenue from your sales report",
      bars: [38, 52, 44, 70, 58, 82, 66, 92],
    },
  },
  rider: {
    label: "Rider",
    title: "Deliver orders in your zone.",
    points: [
      ["bike", "Switch your availability with one tap"],
      ["route", "Mark pick-ups and drop-offs as you go"],
      ["star", "Earnings, speed and ratings for any period"],
    ],
    card: {
      icon: "route",
      kicker: "Next delivery",
      title: "Pick up at the counter",
      meta: "Then drop off to the customer's active address",
      steps: ["Assigned", "Picked up", "Delivered"],
      at: 1,
    },
  },
  admin: {
    label: "Admin",
    title: "Keep the marketplace healthy.",
    points: [
      ["store", "Approve, suspend or reinstate businesses"],
      ["map", "Compare zones by speed, orders and commission"],
      ["alert", "Catch orders whose totals do not match"],
    ],
    card: {
      icon: "pulse",
      kicker: "Platform health, today",
      title: "Orders, riders and ratings",
      meta: "From the platform health snapshot",
      bars: [60, 64, 58, 72, 76, 70, 84, 80],
    },
  },
};

function PreviewCard({ card }) {
  return (
    <div className={s.preview}>
      <div className={s.previewHead}>
        <span className={s.previewIcon}>
          <Icon name={card.icon} size={16} />
        </span>
        <span className={s.previewKicker}>{card.kicker}</span>
        <span className={s.previewLive} aria-hidden="true" />
      </div>
      <p className={s.previewTitle}>{card.title}</p>
      <p className={s.previewMeta}>{card.meta}</p>
      {card.steps && (
        <ol className={s.previewSteps} style={{ "--n": card.steps.length }}>
          {card.steps.map((step, index) => (
            <li
              key={step}
              className={index <= card.at ? s.previewStepDone : undefined}
              style={{ "--i": index }}
            >
              <span />
              {step}
            </li>
          ))}
        </ol>
      )}
      {card.bars && (
        <div className={s.previewBars} aria-hidden="true">
          {card.bars.map((height, index) => (
            <span key={index} style={{ "--h": `${height}%`, "--i": index }} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function AuthShell({ role, children }) {
  const data = ROLES[role] || ROLES.customer;

  return (
    <div className={s.page}>
      <aside className={s.showcase} aria-hidden="true">
        <div className={s.showGrid} />
        <div className={s.showGlow} />
        <svg className={s.route} viewBox="0 0 560 420" fill="none">
          <path
            className={s.routeShadow}
            d="M40 360c60-10 90-60 150-70s110 40 170 10 60-110 120-140 50-60 40-110"
          />
          <path
            className={s.routeLine}
            pathLength="1"
            d="M40 360c60-10 90-60 150-70s110 40 170 10 60-110 120-140 50-60 40-110"
          />
          <circle className={s.routeStart} cx="40" cy="360" r="7" />
          <circle className={s.routeEnd} cx="520" cy="50" r="10" />
          <circle className={s.routeEndCore} cx="520" cy="50" r="4" />
          <g className={s.courier} opacity="0">
            <circle r="13" fill="#5ab9fc" fillOpacity="0.25" />
            <circle r="6" fill="#ffffff" />
            <animateMotion
              dur="6s"
              begin="2.4s"
              repeatCount="indefinite"
              keyPoints="0;1;1"
              keyTimes="0;0.85;1"
              calcMode="spline"
              keySplines="0.4 0 0.2 1;0 0 1 1"
              path="M40 360c60-10 90-60 150-70s110 40 170 10 60-110 120-140 50-60 40-110"
            />
            <animate
              attributeName="opacity"
              values="0;1;1;0"
              keyTimes="0;0.08;0.85;1"
              dur="6s"
              begin="2.4s"
              repeatCount="indefinite"
            />
          </g>
        </svg>

        <div className={s.showTop}>
          <BrandMark size={32} />
          <span className={s.showName}>DashZone</span>
        </div>

        <div className={s.showCard}>
          <PreviewCard card={data.card} />
        </div>

        <div className={s.showCopy}>
          <p className={s.showRole}>{data.label} workspace</p>
          <p className={s.showTitle}>{data.title}</p>
          <ul className={s.points}>
            {data.points.map(([icon, text]) => (
              <li key={text}>
                <span className={s.pointIcon}>
                  <Icon name={icon} size={15} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className={s.formSide}>
        <header className={s.formTop}>
          <Link href="/" className={s.back}>
            <Icon name="arrow" size={16} className={s.backIcon} />
            Back to start
          </Link>
          <Link href="/" className={s.mobileBrand}>
            <BrandMark size={28} />
            <span>DashZone</span>
          </Link>
          <ThemeToggle className={s.toggle} />
        </header>

        <div className={s.formWrap}>{children}</div>

        <footer className={s.formFoot}>
          Team 117 · Database I, Winter 2026
        </footer>
      </div>
    </div>
  );
}
