import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import OrderTicket from "@/components/ui/OrderTicket";
import ThemeToggle from "@/components/ui/ThemeToggle";
import s from "./auth.module.css";

// Each role sees the ticket it works with, built from the seed data.
const ROLES = {
  customer: {
    title: "Order from restaurants and pharmacies in your zone",
    points: [
      "Search by name or browse a product category",
      "See every fee and discount before you pay",
      "Follow each part of an order to your door",
    ],
    ticket: {
      number: "Order #6",
      status: "On the way",
      statusTone: "action",
      title: "Two shops, one delivery",
      meta: "Maadi · ordered 18:02",
      lines: [
        { label: "Koshary El Tahrir", value: "EGP 120.00" },
        { label: "Seif Pharmacy", value: "EGP 30.00" },
        { label: "Delivery, 2 shops", value: "EGP 40.00" },
      ],
      total: { label: "Paid by card", value: "EGP 190.00" },
      stages: ["Placed", "Preparing", "Picked up", "Delivered"],
      stage: 2,
    },
  },
  partner: {
    title: "Run your restaurant or pharmacy on DashZone",
    points: [
      "Set prices, discounts and what is in stock",
      "See where your business stands with admins",
      "Sales and ratings for any period you pick",
    ],
    ticket: {
      number: "Suborder #1",
      status: "Preparing",
      statusTone: "warn",
      title: "Koshary El Tahrir",
      meta: "For order #1 · rider 12 on the way",
      lines: [
        { qty: 2, label: "Koshary Large", value: "EGP 120.00" },
      ],
      total: { label: "Your share", value: "EGP 120.00" },
      stages: ["Received", "Preparing", "Picked up"],
      stage: 1,
    },
  },
  rider: {
    title: "Deliver orders in your zone, at your own hours",
    points: [
      "Turn your shift on and off with one switch",
      "Mark each pick-up and drop-off as you go",
      "Earnings and ratings for any period",
    ],
    ticket: {
      number: "Delivery #9",
      status: "Picked up",
      statusTone: "action",
      title: "Koshary El Tahrir to Ahmed Salem",
      meta: "Maadi · picked up 18:20",
      lines: [
        { label: "Order", value: "#6" },
        { label: "Delivery fee", value: "EGP 20.00" },
      ],
      total: { label: "You earn", value: "EGP 16.00" },
      stages: ["Assigned", "Picked up", "Delivered"],
      stage: 1,
    },
  },
  admin: {
    title: "Keep the marketplace honest and running",
    points: [
      "Approve, suspend or reinstate businesses",
      "Set zone fees and compare delivery speed",
      "Catch orders whose payments do not add up",
    ],
    ticket: {
      number: "Order #3",
      status: "Mismatch",
      statusTone: "danger",
      title: "Payment does not match the order",
      meta: "Flagged by the reconciliation check",
      lines: [
        { label: "Order total", value: "EGP 232.00" },
        { label: "Payment received", value: "EGP 255.00" },
        { label: "Difference", value: "EGP 23.00", flag: true },
      ],
      total: { label: "To review", value: "1 order" },
    },
  },
};

export default function AuthShell({ role, children }) {
  const data = ROLES[role] || ROLES.customer;

  return (
    <div className={s.page}>
      <div className={s.formSide}>
        <header className={s.formTop}>
          <Link href="/" className={s.brand}>
            <BrandMark size={20} />
            <span>DashZone</span>
          </Link>
          <div className={s.topActions}>
            <Link href="/" className={s.back}>
              Home
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className={s.formWrap} id="main-content">
          {children}
        </main>

        <footer className={s.formFoot}>Team 117 · Database I, Winter 2026</footer>
      </div>

      <aside className={s.showcase} aria-label="What this workspace is for">
        <div className={s.showInner}>
          <OrderTicket {...data.ticket} className={s.ticket} />
          <div className={s.showCopy}>
            <p className={s.showTitle}>{data.title}</p>
            <ul className={s.points}>
              {data.points.map((text) => (
                <li key={text}>
                  <Icon name="check" size={16} />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
