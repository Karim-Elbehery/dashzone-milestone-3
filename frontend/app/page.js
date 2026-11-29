import Link from "next/link";
import BrandMark from "@/components/BrandMark";

const bars = [34, 48, 42, 66, 56, 74, 62, 86, 70, 90, 78, 96];

function Fact({ children }) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className="mt-[7px] flex h-4 w-4 flex-none items-center justify-center rounded-full bg-action-soft text-action"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M2 5.2 4.1 7.3 8 3.4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{children}</span>
    </li>
  );
}

function PreviewRow({ name, category, price, state }) {
  const available = state === "Available";
  return (
    <div className="flex items-center justify-between gap-3 rounded-[8px] border border-line bg-surface px-2.5 py-2">
      <div className="min-w-0">
        <p className="truncate text-[11px] font-medium leading-4 text-ink">
          {name}
        </p>
        <p className="truncate text-[10px] leading-4 text-muted">{category}</p>
      </div>
      <div className="flex flex-none items-center gap-2">
        <span className="text-[11px] font-medium tabular-nums text-ink">
          {price}
        </span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${
            available ? "bg-ok-soft text-ok" : "bg-bg text-muted"
          }`}
        >
          {state}
        </span>
      </div>
    </div>
  );
}

function MiniNav({ children, active = false }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-[6px] px-2 py-1.5 text-[11px] ${
        active ? "bg-action-soft font-medium text-action" : "text-muted"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-action" : "bg-line-strong"
        }`}
      />
      {children}
    </div>
  );
}

function PreviewFrame() {
  return (
    <div
      role="img"
      aria-label="Preview of the partner dashboard: a product list with prices and availability, and a 30-day revenue chart."
      className="overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_1px_2px_rgba(20,22,26,0.04),0_24px_64px_rgba(20,22,26,0.09)]"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <BrandMark size={20} className="rounded-[6px] bg-action text-white" />
          <span className="text-[12px] font-medium text-ink">
            Partner dashboard
          </span>
        </div>
        <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] font-medium text-muted">
          Sample data
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[136px_minmax(0,1fr)]">
        <div className="hidden border-r border-line bg-[#fafbfc] p-3 sm:block">
          <div className="space-y-1">
            <MiniNav>Home</MiniNav>
            <MiniNav>My business</MiniNav>
            <MiniNav active>Products</MiniNav>
            <MiniNav>Performance</MiniNav>
          </div>
          <div className="mt-6 border-t border-line pt-3">
            <p className="truncate text-[10px] font-medium text-ink">
              Koshary El Tahrir
            </p>
            <p className="text-[10px] text-muted">@tarek.fouad</p>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold leading-5 text-ink">
                Products
              </p>
              <p className="text-[10px] leading-4 text-muted">
                4 products · 1 unavailable
              </p>
            </div>
            <span className="rounded-[6px] bg-action px-2.5 py-1 text-[10px] font-medium text-white">
              Add product
            </span>
          </div>

          <div className="mt-3 space-y-1.5">
            <PreviewRow
              name="Lentil soup"
              category="Starters"
              price="EGP 45.00"
              state="Available"
            />
            <PreviewRow
              name="Grilled chicken"
              category="Main dishes"
              price="EGP 120.00"
              state="Available"
            />
            <PreviewRow
              name="Rice pudding"
              category="Desserts"
              price="EGP 30.00"
              state="Available"
            />
            <PreviewRow
              name="Feteer meshaltet"
              category="Main dishes"
              price="EGP 80.00"
              state="Unavailable"
            />
          </div>

          <div className="mt-4 rounded-[10px] border border-line bg-[#fafbfc] p-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[10px] font-medium text-ink">
                Revenue, last 30 days
              </p>
              <p className="text-[12px] font-semibold tabular-nums text-ink">
                EGP 2,480.00
              </p>
            </div>
            <div className="mt-2 flex h-12 items-end gap-1.5" aria-hidden="true">
              {bars.map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-[2px]"
                  style={{
                    height: `${height}%`,
                    background:
                      index === bars.length - 1
                        ? "var(--action)"
                        : "rgba(35, 80, 217, 0.18)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoleCard({
  name,
  description,
  available = false,
  loginHref,
  registerHref,
}) {
  return (
    <article className="flex flex-col rounded-[16px] border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[17px] font-medium leading-6 text-ink">{name}</h3>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            available ? "bg-ok-soft text-ok" : "bg-bg text-muted"
          }`}
        >
          {available ? "Open" : "Not open yet"}
        </span>
      </div>
      <p className="mt-2 text-[14px] leading-[1.6] text-muted">{description}</p>
      <div className="mt-5 flex flex-col gap-2">
        {available ? (
          <>
            <Link
              href={loginHref}
              className="inline-flex h-10 items-center justify-center rounded-[8px] bg-action px-4 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 ease-[var(--ease)] hover:-translate-y-px hover:bg-action-strong active:translate-y-px"
            >
              Log in
            </Link>
            <Link
              href={registerHref}
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-4 text-[14px] font-medium text-ink transition-[background-color,border-color,transform] duration-150 ease-[var(--ease)] hover:-translate-y-px hover:border-muted hover:bg-bg active:translate-y-px"
            >
              Create an account
            </Link>
          </>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-10 cursor-not-allowed items-center justify-center rounded-[8px] border border-line bg-bg px-4 text-[14px] font-medium text-muted"
          >
            Sign-in not open
          </span>
        )}
      </div>
    </article>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <a className="dz-skip" href="#main">
        Skip to content
      </a>

      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark
              size={28}
              className="rounded-[8px] bg-action text-white"
            />
            <span className="text-[17px] font-semibold tracking-[-0.01em]">
              DashZone
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4" aria-label="Account">
            <Link
              href="/partner/login"
              className="hidden text-[14px] font-medium text-muted transition-colors duration-150 hover:text-ink sm:inline"
            >
              Sign in
            </Link>
            <Link
              href="/partner/register"
              className="inline-flex h-10 items-center rounded-[8px] bg-action px-4 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 ease-[var(--ease)] hover:-translate-y-px hover:bg-action-strong active:translate-y-px"
            >
              Create account
            </Link>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 lg:min-h-[calc(100svh-72px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:pb-24 lg:pt-20">
          <div>
            <p
              className="dz-in inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[12px] font-medium text-muted"
              style={{ animationDelay: "0ms" }}
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-ok"
              />
              Partner dashboard is open
            </p>

            <h1
              className="dz-in mt-5 text-[40px] font-medium leading-[1.08] tracking-[-0.03em] text-ink sm:text-[52px] lg:text-[56px]"
              style={{ animationDelay: "60ms" }}
            >
              One marketplace for local delivery.
            </h1>

            <p
              className="dz-in mt-5 max-w-[56ch] text-[17px] leading-[1.65] text-muted"
              style={{ animationDelay: "140ms" }}
            >
              Customers order from nearby businesses, partners run their
              storefront, riders deliver, and admins keep the platform healthy.
              DashZone is the shared system behind all four.
            </p>

            <div
              className="dz-in mt-8 flex flex-col gap-3 sm:flex-row"
              style={{ animationDelay: "220ms" }}
            >
              <Link
                href="/partner/login"
                className="inline-flex h-12 items-center justify-center rounded-[8px] bg-action px-6 text-[15px] font-medium text-white transition-[background-color,transform] duration-150 ease-[var(--ease)] hover:-translate-y-px hover:bg-action-strong active:translate-y-px"
              >
                Partner sign in
              </Link>
              <Link
                href="/partner/register"
                className="inline-flex h-12 items-center justify-center rounded-[8px] border border-line-strong bg-surface px-6 text-[15px] font-medium text-ink transition-[background-color,border-color,transform] duration-150 ease-[var(--ease)] hover:-translate-y-px hover:border-muted hover:bg-bg active:translate-y-px"
              >
                Create a partner account
              </Link>
            </div>

            <ul
              className="dz-in mt-9 grid gap-2.5 text-[14px] leading-6 text-muted"
              style={{ animationDelay: "300ms" }}
            >
              <Fact>Business status, approvals and suspension reasons</Fact>
              <Fact>Products, prices and discounts in one list</Fact>
              <Fact>Sales and customer feedback for a period you choose</Fact>
            </ul>
          </div>

          <div className="dz-settle" style={{ animationDelay: "120ms" }}>
            <PreviewFrame />
          </div>
        </section>

        <section className="border-t border-line bg-surface py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-[56ch]">
              <h2 className="text-[28px] font-medium leading-[1.2] tracking-[-0.02em] text-ink sm:text-[34px]">
                Sign in with your account.
              </h2>
              <p className="mt-3 text-[16px] leading-[1.6] text-muted">
                Each account type opens its own workspace. Pick yours to sign in
                or create an account.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr_1fr]">
              <RoleCard
                name="Partner"
                description="Your business, products and performance."
                available
                loginHref="/partner/login"
                registerHref="/partner/register"
              />
              <RoleCard
                name="Customer"
                description="Order from local businesses near you."
                available
                loginHref="/customer/login"
                registerHref="/customer/register"
              />
              <RoleCard
                name="Rider"
                description="Deliveries, availability and earnings."
                available
                loginHref="/rider/login"
                registerHref="/rider/register"
              />
              <RoleCard
                name="Admin"
                description="Platform health, approvals and zones."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-bg">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2.5 text-[14px] font-medium text-ink">
            <BrandMark size={22} className="rounded-[6px] bg-action text-white" />
            DashZone
          </div>
          <p className="text-[13px] text-muted">
            Team 117 · Database I, Winter 2026 · Milestone 3
          </p>
          <div className="flex gap-4 text-[14px] text-muted">
            <Link
              href="/partner/login"
              className="transition-colors duration-150 hover:text-ink"
            >
              Partner sign in
            </Link>
            <Link
              href="/partner/register"
              className="transition-colors duration-150 hover:text-ink"
            >
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
