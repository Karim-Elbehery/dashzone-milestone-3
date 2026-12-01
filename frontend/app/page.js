import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import OrderTicket from "@/components/ui/OrderTicket";
import ThemeToggle from "@/components/ui/ThemeToggle";
import RollingNumber from "@/components/landing/RollingNumber";
import ui from "./ui.module.css";
import s from "./landing.module.css";

const ROLES = [
  {
    id: "customer",
    name: "Customer",
    text: "Order from restaurants and pharmacies in your zone and follow each part of the order to your door.",
    points: ["One cart across several shops", "Vouchers, saved cards and a wallet", "Feedback and rider ratings"],
    login: "/customer/login",
    register: "/customer/register",
  },
  {
    id: "partner",
    name: "Partner",
    text: "Run your restaurant or pharmacy: business details, products, prices, discounts and the reviews that follow.",
    points: ["Products with time-limited discounts", "Approval and suspension status", "Sales and ratings for any period"],
    login: "/partner/login",
    register: "/partner/register",
  },
  {
    id: "rider",
    name: "Rider",
    text: "Start a shift, pick up from the shop, hand over at the door and keep 80% of every delivery fee.",
    points: ["One switch to go on shift", "Pick-up and drop-off steps", "Earnings and rating history"],
    login: "/rider/login",
    register: "/rider/register",
  },
  {
    id: "admin",
    name: "Admin",
    text: "Approve businesses, set zone fees, issue vouchers and catch every payment that does not match its order.",
    points: ["Business moderation", "Zones, fees and vouchers", "Revenue and rider rankings"],
    login: "/admin/login",
    note: "Admin accounts are created by a Super Admin",
  },
];

// Order #1 from the seed data, as each workspace sees it.
const FLOW = [
  { who: "Customer", title: "Places one order", text: "Items from two shops, one checkout and one card payment.", ref: "Order #1", value: "EGP 260.00" },
  { who: "Partner", title: "Prepares its part", text: "Koshary El Tahrir sees only its own suborder.", ref: "Suborder #1", value: "EGP 120.00" },
  { who: "Rider", title: "Delivers it", text: "Assigned in Maadi, picked up, then marked delivered.", ref: "Rider 12", value: "30 min" },
  { who: "Admin", title: "Checks the payment", text: "The card payment equals the order total, so it is reconciled.", ref: "Payment #1", value: "EGP 260.00" },
];

const ZONES = [
  ["Heliopolis", 15],
  ["Maadi", 20],
  ["Zamalek", 25],
  ["New Cairo", 30],
];

// A headline whose words rise one after another out of their own line.
function Words({ text }) {
  const words = text.split(" ");
  return words.map((word, index) => (
    <span key={`${word}-${index}`}>
      <span className={s.word}>
        <span style={{ "--w": index }}>{word}</span>
      </span>
      {index < words.length - 1 ? " " : null}
    </span>
  ));
}

export default function HomePage() {
  return (
    <div className={s.page}>
      <a className="dz-skip" href="#main">
        Skip to content
      </a>

      <header className={s.header}>
        <div className={s.headerInner}>
          <Link href="/" className={s.brand} aria-label="DashZone home">
            <BrandMark size={20} />
            <span>DashZone</span>
          </Link>
          <nav className={s.nav} aria-label="Sections">
            <a href="#flow">How it works</a>
            <a href="#numbers">The database</a>
            <a href="#roles">Workspaces</a>
          </nav>
          <div className={s.headerActions}>
            <ThemeToggle />
            <a href="#roles" className={s.signIn}>
              Sign in
            </a>
            <Link href="/customer/register" className={`${ui.btn} ${ui.btnPrimary} ${ui.btnSmall}`}>
              Create an account
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.heroCopy}>
            <p className={s.kicker}>Maadi · Zamalek · New Cairo · Heliopolis</p>
            <h1 className={s.heroTitle} id="hero-title">
              <Words text="Local delivery from Cairo's restaurants and pharmacies" />
            </h1>
            <p className={s.heroLead}>
              Fill one cart from several shops and pay once. Each shop prepares
              its own part, a rider in your zone brings it, and admins check
              that every payment matches its order.
            </p>
            <div className={s.heroActions}>
              <Link href="/customer/register" className={`${ui.btn} ${ui.btnPrimary}`}>
                Start ordering
                <Icon name="arrow" size={16} />
              </Link>
              <a href="#roles" className={`${ui.btn} ${ui.btnSecondary}`}>
                Sign in to a workspace
              </a>
            </div>
            <p className={s.heroFact}>
              Delivery from <b>EGP 15</b> in Heliopolis
            </p>
          </div>

          <div className={s.heroVisual}>
            <div className={s.heroStage}>
              <OrderTicket
                className={s.heroTicket}
                number="Order #6"
                status="On the way"
                statusTone="action"
                title="Ahmed Salem, Maadi"
                meta="Ordered 18:02 · paid by card"
                lines={[
                  { label: "Koshary El Tahrir", sub: "Picked up 18:20 · rider 12", value: "EGP 120.00" },
                  { label: "Seif Pharmacy", sub: "Preparing", value: "EGP 30.00" },
                  { label: "Delivery, 2 shops", value: "EGP 40.00" },
                ]}
                total={{ label: "Total", value: "EGP 190.00" }}
                stages={["Placed", "Preparing", "Picked up", "Delivered"]}
                stage={2}
              />
            </div>
          </div>
        </section>

        <section className={s.section} id="flow" aria-labelledby="flow-title">
          <div className={s.sectionHead}>
            <h2 className={s.sectionTitle} id="flow-title">
              One order, four workspaces
            </h2>
            <p className={s.sectionLead}>
              Order #1 from the seed data, followed from checkout to the
              payment check.
            </p>
          </div>
          <ol className={s.flow}>
            {FLOW.map((step, index) => (
              <li className={s.flowStep} key={step.who}>
                <span className={s.flowIndex}>{String(index + 1).padStart(2, "0")}</span>
                <span className={s.flowWho}>{step.who}</span>
                <h3 className={s.flowTitle}>{step.title}</h3>
                <p className={s.flowText}>{step.text}</p>
                <p className={s.flowRef}>
                  <span>{step.ref}</span>
                  <span>{step.value}</span>
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.band} id="numbers" aria-labelledby="numbers-title">
          <div className={s.bandInner}>
            <div className={s.sectionHead}>
              <h2 className={s.sectionTitle} id="numbers-title">
                Every screen runs on one SQL Server database
              </h2>
              <p className={s.sectionLead}>
                Stored procedures do the work. The interface calls them and
                shows the result.
              </p>
            </div>
            <dl className={s.stats}>
              <div className={s.stat}>
                <dt>Tables</dt>
                <dd>
                  <RollingNumber value={25} />
                </dd>
              </div>
              <div className={s.stat}>
                <dt>Procedures, functions, views and triggers</dt>
                <dd>
                  <RollingNumber value={103} />
                </dd>
              </div>
              <div className={s.stat}>
                <dt>Delivery zones, each with its own fee</dt>
                <dd>
                  <RollingNumber value={4} />
                </dd>
              </div>
              <div className={s.stat}>
                <dt>Of each delivery fee paid to the rider</dt>
                <dd>
                  <RollingNumber value={80} suffix="%" />
                </dd>
              </div>
            </dl>
            <div className={s.zones}>
              <p className={s.zonesLabel}>Delivery fee by zone</p>
              <ul className={s.zoneList}>
                {ZONES.map(([zone, fee]) => (
                  <li key={zone}>
                    <span>{zone}</span>
                    <b>EGP {fee}.00</b>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={s.section} id="roles" aria-labelledby="roles-title">
          <div className={s.sectionHead}>
            <h2 className={s.sectionTitle} id="roles-title">
              Choose your workspace
            </h2>
            <p className={s.sectionLead}>
              Each account type signs in to its own workspace.
            </p>
          </div>
          <div className={s.roles}>
            {ROLES.map((role) => (
              <article className={s.role} key={role.id}>
                <h3 className={s.roleName}>{role.name}</h3>
                <p className={s.roleText}>{role.text}</p>
                <ul className={s.rolePoints}>
                  {role.points.map((point) => (
                    <li key={point}>
                      <Icon name="check" size={16} />
                      {point}
                    </li>
                  ))}
                </ul>
                <div className={s.roleActions}>
                  <Link href={role.login} className={`${ui.btn} ${ui.btnSecondary}`}>
                    Sign in
                  </Link>
                  {role.register ? (
                    <Link href={role.register} className={ui.textLink}>
                      Create an account
                    </Link>
                  ) : (
                    <span className={s.roleNote}>{role.note}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={s.close} aria-labelledby="close-title">
          <h2 className={s.closeTitle} id="close-title">
            Order, prepare, deliver, reconcile
          </h2>
          <div className={s.closeActions}>
            <Link href="/customer/register" className={`${ui.btn} ${ui.btnPrimary}`}>
              Start ordering
              <Icon name="arrow" size={16} />
            </Link>
            <Link href="/partner/register" className={`${ui.btn} ${ui.btnSecondary}`}>
              List your business
            </Link>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.footerInner}>
          <div className={s.footerBrand}>
            <Link href="/" className={s.brand}>
              <BrandMark size={20} />
              <span>DashZone</span>
            </Link>
            <p>A local delivery marketplace for Cairo</p>
          </div>
          <nav className={s.footerCols} aria-label="Footer">
            <div>
              <p className={s.footerHead}>Sign in</p>
              <Link href="/customer/login">Customer</Link>
              <Link href="/partner/login">Partner</Link>
              <Link href="/rider/login">Rider</Link>
              <Link href="/admin/login">Admin</Link>
            </div>
            <div>
              <p className={s.footerHead}>Create an account</p>
              <Link href="/customer/register">Customer</Link>
              <Link href="/partner/register">Partner</Link>
              <Link href="/rider/register">Rider</Link>
            </div>
          </nav>
        </div>
        <div className={s.footerBase}>
          <span>Team 117 · Database I, Winter 2026 · Milestone 3</span>
          <ThemeToggle label />
        </div>
      </footer>
    </div>
  );
}
