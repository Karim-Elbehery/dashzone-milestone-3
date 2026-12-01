import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import Icon from "@/components/partner/Icon";
import ThemeToggle from "@/components/ui/ThemeToggle";
import HeroCollage from "@/components/landing/HeroCollage";
import RollingNumber from "@/components/landing/RollingNumber";
import s from "./landing.module.css";

const ROLES = [
  {
    id: "customer",
    name: "Customer",
    icon: "bag",
    text: "Order from restaurants and pharmacies in your zone and follow every order to your door.",
    points: ["Cart across several businesses", "Vouchers, cards and wallet", "Live order stages and ratings"],
    login: "/customer/login",
    register: "/customer/register",
  },
  {
    id: "partner",
    name: "Partner",
    icon: "store",
    text: "Run your storefront: business details, products, prices, discounts and the reviews that follow.",
    points: ["Products with discounts", "Approval and suspension status", "Sales for any period"],
    login: "/partner/login",
    register: "/partner/register",
  },
  {
    id: "rider",
    name: "Rider",
    icon: "bike",
    text: "Start a shift, pick up from the business, hand over to the customer and keep 80% of the fee.",
    points: ["One switch to go available", "Pick-up and hand-over steps", "Earnings and rating history"],
    login: "/rider/login",
    register: "/rider/register",
  },
  {
    id: "admin",
    name: "Admin",
    icon: "shield",
    text: "Keep the marketplace honest: approve businesses, set zone fees and reconcile every payment.",
    points: ["Business moderation", "Zones, fees and vouchers", "Revenue and rider rankings"],
    login: "/admin/login",
    note: "Accounts are created by a Super Admin",
  },
];

const FLOW = [
  { icon: "bag", who: "Customer", title: "Places one order", text: "Items from several businesses become one order with one payment." },
  { icon: "store", who: "Partner", title: "Prepares a suborder", text: "Each business sees only its own part of the order." },
  { icon: "bike", who: "Rider", title: "Delivers it", text: "Assigned in the zone, picked up, then marked delivered." },
  { icon: "shield", who: "Admin", title: "Reconciles it", text: "Totals and payments are checked against each other." },
];

export default function HomePage() {
  return (
    <div className={s.page}>
      <a className="dz-skip" href="#main">
        Skip to content
      </a>

      <header className={s.header}>
        <div className={s.headerInner}>
          <Link href="/" className={s.logo} aria-label="DashZone home">
            <BrandMark size={30} />
            <span>DashZone</span>
          </Link>

          <nav className={s.nav} aria-label="Page sections">
            <a href="#flow">How an order moves</a>
            <a href="#numbers">The database</a>
            <a href="#roles">Workspaces</a>
          </nav>

          <div className={s.headerActions}>
            <ThemeToggle className={s.iconButton} />
            <Link href="#roles" className={s.headerLink}>
              Sign in
            </Link>
            <Link href="/customer/register" className={`${s.btn} ${s.btnPrimary} ${s.btnSmall}`}>
              Create an account
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className={s.hero} aria-labelledby="hero-title" data-enter="">
          <div className={s.heroGround} aria-hidden="true" />
          <div className={`${s.wrap} ${s.heroGrid}`}>
            <div className={s.heroText}>
              <p className={`${s.kicker} ${s.enter}`} style={{ "--d": "0ms" }}>
                <span className={s.liveDot} aria-hidden="true" />
                Delivering in Maadi, Zamalek, New Cairo and Heliopolis
              </p>
              <h1 id="hero-title" className={`${s.heroTitle} ${s.enter}`} style={{ "--d": "70ms" }}>
                Local delivery for Cairo&apos;s restaurants and pharmacies.
              </h1>
              <p className={`${s.heroLead} ${s.enter}`} style={{ "--d": "150ms" }}>
                Customers order, partners prepare, riders deliver and admins keep the books
                straight. One order moves through four workspaces.
              </p>
              <p className={`${s.heroFact} ${s.enter}`} style={{ "--d": "220ms" }}>
                <Icon name="truck" size={16} />
                Delivery from <b>EGP 15</b> in Heliopolis
              </p>
            </div>

            <div className={`${s.heroVisual} ${s.enterVisual}`}>
              <HeroCollage />
            </div>

            <div className={s.heroSide}>
              <p className={`${s.sideLabel} ${s.enter}`} style={{ "--d": "260ms" }}>
                Sign in to your workspace
              </p>
              <ul className={s.sideList}>
                {ROLES.map((role, index) => (
                  <li key={role.id} className={s.enter} style={{ "--d": `${300 + index * 50}ms` }}>
                    <Link href={role.login} className={s.sideLink}>
                      <span className={s.sideIcon} aria-hidden="true">
                        <Icon name={role.icon} size={17} />
                      </span>
                      <span className={s.sideName}>{role.name}</span>
                      <Icon name="arrow" size={16} className={s.sideArrow} />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className={`${s.sideAction} ${s.enter}`} style={{ "--d": "520ms" }}>
                <Link href="/customer/register" className={`${s.btn} ${s.btnPrimary} ${s.btnLarge}`}>
                  Create an account
                  <Icon name="arrow" size={18} data-slide="" />
                </Link>
                <p>Free for customers, partners and riders.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="flow" className={s.section} aria-labelledby="flow-title">
          <div className={s.wrap}>
            <div className={s.sectionHead}>
              <h2 id="flow-title" className={s.h2}>
                One order, four workspaces.
                <span> Each step is a row in the same database.</span>
              </h2>
            </div>

            <div className={s.flow}>
              <svg className={s.flowLines} viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
                <path d="M125 20 H875" className={s.flowTrack} />
                <path d="M125 20 H875" className={s.flowPulse} />
              </svg>
              <ol className={s.flowSteps}>
                {FLOW.map((step, index) => (
                  <li key={step.who} className={s.flowStep} style={{ "--i": index }}>
                    <span className={s.flowNode} aria-hidden="true">
                      <Icon name={step.icon} size={20} />
                    </span>
                    <span className={s.flowWho}>
                      {String(index + 1).padStart(2, "0")} · {step.who}
                    </span>
                    <h3 className={s.flowTitle}>{step.title}</h3>
                    <p className={s.flowText}>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className={s.ledger} aria-label="An example order">
              <div className={s.ledgerHead}>
                <span>Order #1 · EGP 260.00</span>
                <span className={s.ledgerMono}>Orders → SubOrder → Delivery → Payment</span>
              </div>
              <div className={s.ledgerRows}>
                <div><span>Koshary El Tahrir</span><span>Suborder #1 · EGP 120.00</span><span>Rider 12 · 30 min</span><b>Delivered</b></div>
                <div><span>Pizza Roma</span><span>Suborder #2 · EGP 100.00</span><span>Rider 13 · 20 min</span><b>Delivered</b></div>
                <div><span>Payment #1</span><span>Card · EGP 260.00</span><span>Equals the order total</span><b data-tone="ok">Reconciled</b></div>
              </div>
            </div>
          </div>
        </section>

        <section id="numbers" className={`${s.section} ${s.band}`} aria-labelledby="numbers-title" data-moment="counter-rolls">
          <div className={s.bandGround} aria-hidden="true" />
          <div className={s.wrap}>
            <div className={s.sectionHead}>
              <h2 id="numbers-title" className={s.h2}>
                Built on a SQL Server schema.
                <span> The numbers below come from the project&apos;s own scripts.</span>
              </h2>
            </div>
            <div className={s.stats}>
              <div className={s.stat}>
                <span className={s.statValue}><RollingNumber value={25} /></span>
                <span className={s.statLabel}>Tables, from Users to Payment</span>
              </div>
              <div className={s.stat}>
                <span className={s.statValue}><RollingNumber value={103} /></span>
                <span className={s.statLabel}>Procedures, functions, views and triggers</span>
              </div>
              <div className={s.stat}>
                <span className={s.statValue}><RollingNumber value={4} /></span>
                <span className={s.statLabel}>Delivery zones, each with its own fee</span>
              </div>
              <div className={s.stat}>
                <span className={s.statValue}><RollingNumber value={80} suffix="%" /></span>
                <span className={s.statLabel}>Of each delivery fee paid to the rider</span>
              </div>
            </div>
            <div className={s.zones}>
              {[
                ["Heliopolis", "15.00"],
                ["Maadi", "20.00"],
                ["Zamalek", "25.00"],
                ["New Cairo", "30.00"],
              ].map(([zone, fee]) => (
                <div className={s.zone} key={zone}>
                  <Icon name="pin" size={15} />
                  <span>{zone}</span>
                  <b>EGP {fee}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="roles" className={s.section} aria-labelledby="roles-title">
          <div className={s.wrap}>
            <div className={s.sectionHead}>
              <h2 id="roles-title" className={s.h2}>
                Pick your workspace.
                <span> Each account type opens its own.</span>
              </h2>
            </div>
            <div className={s.roles}>
              {ROLES.map((role) => (
                <article key={role.id} className={s.role} data-role={role.id}>
                  <div className={s.roleTop}>
                    <span className={s.roleIcon} aria-hidden="true">
                      <Icon name={role.icon} size={22} />
                    </span>
                    <h3 className={s.roleName}>{role.name}</h3>
                  </div>
                  <p className={s.roleText}>{role.text}</p>
                  <ul className={s.rolePoints}>
                    {role.points.map((point) => (
                      <li key={point}>
                        <Icon name="check" size={14} />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className={s.roleActions}>
                    <Link href={role.login} className={`${s.btn} ${s.btnPrimary}`}>
                      Sign in as {role.name.toLowerCase()}
                    </Link>
                    {role.register ? (
                      <Link href={role.register} className={`${s.btn} ${s.btnQuiet}`}>
                        Create a {role.name.toLowerCase()} account
                      </Link>
                    ) : (
                      <p className={s.roleNote}>
                        <Icon name="info" size={14} />
                        {role.note}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${s.section} ${s.close}`} aria-labelledby="close-title">
          <div className={s.wrap}>
            <h2 id="close-title" className={s.closeTitle}>
              <span>Order.</span> <span>Prepare.</span> <span>Deliver.</span> <span>Reconcile.</span>
            </h2>
            <div className={s.closeRow}>
              <p>Open the customer workspace and place your first order in Maadi.</p>
              <div className={s.closeActions}>
                <Link href="/customer/register" className={`${s.btn} ${s.btnPrimary} ${s.btnLarge}`}>
                  Create an account
                  <Icon name="arrow" size={18} data-slide="" />
                </Link>
                <Link href="/customer/login" className={`${s.btn} ${s.btnQuiet} ${s.btnLarge}`}>
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.wrap}>
          <div className={s.footerTop}>
            <div className={s.footerBrand}>
              <BrandMark size={34} />
              <p>Local delivery for Cairo&apos;s restaurants and pharmacies.</p>
            </div>
            <nav className={s.footerCols} aria-label="Workspaces">
              <div>
                <p>Order</p>
                <Link href="/customer/login">Customer sign in</Link>
                <Link href="/customer/register">Create a customer account</Link>
              </div>
              <div>
                <p>Sell and deliver</p>
                <Link href="/partner/login">Partner sign in</Link>
                <Link href="/rider/login">Rider sign in</Link>
              </div>
              <div>
                <p>Run the platform</p>
                <Link href="/admin/login">Admin sign in</Link>
                <a href="#numbers">The database</a>
              </div>
            </nav>
          </div>
          <p className={s.footerWord} aria-hidden="true">DashZone</p>
          <div className={s.footerBottom}>
            <span>Team 117 · Database I, Winter 2026 · Milestone 3</span>
            <ThemeToggle className={s.footerTheme} label />
          </div>
        </div>
      </footer>
    </div>
  );
}
