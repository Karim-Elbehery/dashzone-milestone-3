# DashZone — Milestone 3

Data Base I, Winter 2026, **Team 117**.

**Deadline: Thursday 3 December 2026, 11:59 PM.**
**Submission: one zip named `Team_117.zip`** — the source code plus `sql/Team_117.sql`.

## What it is

A web app on top of our Milestone 2 SQL Server database. The database is already given to us (database script + `seed_data.sql` on CMS). **We do not rewrite the Milestone 2 business logic.** Every action on the website calls the matching Milestone 2 procedure, function or view, and the website never writes to the tables directly. The one exception is `sql/Team_117.sql`, which adds read-only helpers the given SQL does not provide, plus one fix for a bug in the given `Reinstate_Business` (see `sql/Team_117.sql` below).

## Stack

- **Backend:** FastAPI (Python)
- **Frontend:** Next.js
- **Database:** SQL Server, accessed through pyodbc

## How to run it

Prerequisites: Python 3.11 or newer, Node.js 18 or newer, SQL Server 2022 with ODBC Driver 18, and `sqlcmd`. Every step below was verified end to end from a fresh clone.

### 1. Database

Run the three scripts in this order, against a clean SQL Server. The `-C` flag trusts the server certificate (needed for ODBC Driver 18).

```bash
sqlcmd -S localhost -U sa -P <password> -C -i sql/MS3_Database_Solution.sql
sqlcmd -S localhost -U sa -P <password> -C -i sql/seed_data.sql
sqlcmd -S localhost -U sa -P <password> -C -i sql/Team_117.sql
```

This creates the database `LocalDeliveryMarketplace_Team_00` with 25 tables, 48 procedures, 42 functions and 13 views, plus the seed data: 24 users, 4 zones, 8 businesses, 20 products, 7 vouchers and 8 orders.

### 2. Backend

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env
```

Edit `.env` and set `DB_PASSWORD` to the SQL Server SA password. The other settings already have the local defaults in `.env.example`: `DB_SERVER=localhost`, `DB_NAME=LocalDeliveryMarketplace_Team_00`, `DB_USER=sa`, `DB_DRIVER=ODBC Driver 18 for SQL Server`. Set `SESSION_SECRET` to a long random string (it signs the session cookie). Never commit `.env`.

```bash
.venv/bin/python -m uvicorn main:app --port 8000 --reload
```

Check it is up:

```bash
curl http://localhost:8000/health
```

When the database is up it answers `{"ok": true, "code": 0, "message": "OK", "data": {"status": "ok", "database": "ok"}}`. When the database is down it answers HTTP 503 with `"database": "down"`. Note: `/health` is at the backend root; there is no `/api/health`.

Run the backend test suite with:

```bash
.venv/bin/python test_api.py
```

It exercises every endpoint against the live database and prints `100 passed, 0 failed`. It creates its own test accounts and orders and leaves those rows in the database, so run it against a database you can reseed afterwards if you want the seed data untouched.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**. Use `localhost`, not `127.0.0.1`: the backend only allows `http://localhost:3000` through CORS, so logging in from `127.0.0.1` fails.

## How to use it

The landing page shows the four roles. Pick one, then log in or register. Admins only log in (there is no admin registration page); customers, partners and riders register first, then log in. Every page has a Log out button. Pages are guarded by role: a signed-in user of the wrong type is blocked, and a signed-out user is sent to the login page. Each role has its own home page with live context (recent orders, deliveries, approvals, zone fees) and a sidebar listing that role's live items. A light/dark theme toggle sits in the header and is remembered per browser. Motion (count-up figures, staggered entrances, a sliding nav marker) respects the reduced-motion setting.

### Test logins (seed data)

| Role | Username | Password | Notes |
| --- | --- | --- | --- |
| Super Admin | `mona.hassan` | `Pass@001` | Full access: create admins and zones, change fees, suspend/reinstate, issue vouchers, blacklist |
| Zone Admin | `karim.adel` | `Pass@002` | Sees only their zone; Super Admin-only actions are hidden |
| Partner | `tarek.fouad` | `Pass@004` | Owns Koshary El Tahrir |
| Rider | `ali.ibrahim` | `Pass@012` | |
| Customer | `ahmed.salem` | `Pass@017` | Wallet EGP 500.00, active address in Maadi |

## What each role can do

### Admin (3.2 accounts and governance, 3.3 zones and insights)

**3.2 Accounts and governance:**
- a) Admin login and home page (name, role, zone for a Zone Admin; Super Admin-only features hidden from Zone Admins). Uses: `AdminLoginValidation`
- b) Businesses awaiting approval, approve or reject each one from the same page. Uses: `PendingBusinessApprovals`, `Approve_Business`, `Reject_Business`
- c) Suspend an Active business with a reason, reinstate a Suspended one (Super Admin only). Browse all business profiles filtered by status and type. Uses: `allBusinessProfiles`, `Suspend_Business`, `Reinstate_Business`
- d) Create a new admin, assign or move a Zone Admin to a zone (Super Admin only). Uses: `Create_Admin`, `Assign_Admin_Zone`
- e) Issue a voucher to a customer, view all active vouchers. Uses: `Issue_Voucher`, `ActiveVouchers`
- f) Blacklist a customer with a reason, lift a blacklist I set. Uses: `Blacklist_Customer`, `Lift_Customer_Blacklist`

**3.3 Zones and platform insights:**
- a) Platform dashboard on the admin home page: is the platform healthy today, and is anything wrong? Orders whose totals do not match are a warning the admin must not miss. Uses: `Platform_Health_Snapshot`, `Reconcile_Order_Totals`
- b) View all zones with delivery fees, create a zone, change a zone's fee (Super Admin only). Uses: `Create_Zone`, `Update_Zone_Fee`
- c) Zone comparison: which zone is strongest and which needs help? Compare by businesses, orders, delivery speed and commission, for a date range I choose. Uses: `BusinessesPerZone`, `ZoneDeliveryPerformance`, `ZoneOrderReport`
- d) Revenue of a day: where did the money come from, and how much did the platform earn? Uses: `Daily_Revenue_Report`
- e) Riders: who are the best riders of a period, and who is falling behind? Uses: `TopRiders`, `RiderPerformanceSummary`
- f) Market: what sells most, and which businesses do customers love or avoid? Uses: `TopSellingProducts`, `BusinessRatingsSummary`

### Partner (3.4a–d)

- a) Register as a partner and log in. Uses: `Partner_Register`, `PartnerLoginValidation`
- b) Register my business (again if it was Rejected) and always see where it stands: Pending, Active, Suspended with its reason, or Rejected. Update my hours and website, add a phone number. Uses: `Register_Business`, `Update_Business_Info`, `h_MyBusiness`, `h_BusinessPhones`
- c) Manage my products: add or edit a product, deactivate or reactivate it, set or remove its discount. Uses: `Upsert_Product`, `Toggle_Product_Status`, `Set_Product_Promotion`
- d) My business performance: which products bring my revenue in a period, and what do customers think of me? Uses: `BusinessSalesReport`, `BusinessFeedbackOverview`

### Rider (3.4e–g)

- e) Register as a rider, log in, switch my availability. Uses: `Rider_Register`, `RiderLoginValidation`, `Set_Rider_Availability`
- f) My active deliveries: each delivery shows where it is in its journey, and I mark it as Picked Up or Delivered from there. Uses: `My_Active_Deliveries`, `Mark_Picked_Up`, `Mark_Delivered`
- g) My performance: how much did I earn in a period, how fast am I, and how do customers rate me? Uses: `My_Earnings`, `My_Rating_Summary`, `My_Delivery_History`

### Customer (3.5 account, cart and checkout, 3.6 browsing, orders and feedback)

**3.5 Account, cart and checkout:**
- a) Register as a customer and log in. Home page shows my name, my active address and my wallet balance. Uses: `Customer_Register`, `CustomerLoginValidation`
- b) Manage my addresses: add, edit or delete an address, choose my active address. Uses: `Add_Customer_Address`, `Update_Delete_Customer_Address`, `Change_Active_Address`
- c) Save a card. Only the last 4 digits of a card number are ever shown. Uses: `Add_Card`
- d) Create a cart for my active address, add products with a quantity and an optional note, remove products. Uses: `Create_Cart`, `Add_To_Cart`, `Remove_From_Cart`
- e) Check out my cart with a payment method and an optional voucher. Before I confirm, I see how my total is built from each business, the delivery fees and the voucher discount. Uses: `Calculate_Voucher_Discount`, `Checkout_Cart`, `h_CartItems`, `h_MyCards`, `h_MyVouchers`

**3.6 Browsing, orders and feedback:**
- a) Search for businesses by name or browse them by product category. Open a business page with its details, whether it is open now, its rating and its available products. Uses: `Search_Platform`, `Nearby_Businesses_By_Category`, `BusinessRatingsSummary`
- b) Add a business or product to my favorites or remove it, view my favorite products and the products recommended for me. Uses: `Toggle_Favorite`, `My_Favorites`, `Recommended_Products`
- c) My orders: where is my order now, and when will it arrive? Each part of an order shows its progress, and orders on the way show an estimated arrival predicted from the data the database already has (the business's expected delivery time and the zone's real delivery times). Uses: `My_Order_History`, `ZoneDeliveryPerformance`, `h_OrderSubOrders`
- d) Cancel an order (showing the amount that will be refunded) and reorder a past order to one of my addresses. Uses: `Cancel_Order`, `Reorder`
- e) Leave feedback for a delivered part of an order and rate its rider. Uses: `Submit_Feedback`, `Rate_Rider`

## General rules (3.1, applies to every page)

1. Every action calls the matching Milestone 2 procedure, function or view (named under "Uses" above). Do not rewrite the business logic in the website code.
2. Show whether every action was successful or not. The return code (0 to -9, Table 3.1 in the milestone doc) picks the message, and the message is always in the user's words. Never show a raw SQL error or a bare error code.
3. Users only see and change their own records. Never ask a user to type their own ID; the session holds `user_id` and `user_type`, and the frontend never sends a user ID.
4. When a value must be an existing record (zone, business, product, address, card, voucher), the user picks it from a list that shows names, not only IDs.
5. Check inputs before calling the database: required fields, numbers, dates, 11-digit phone, 16-digit card. Hide passwords.
6. Confirm before anything that cannot be undone (blacklisting, suspending, cancelling an order, deleting an address) and say what will happen.
7. Navigate with links, buttons and menus, not by changing the URL.
8. If a page needs data the given helpers do not provide, add your own helper and put it in `sql/Team_117.sql`. It must run without errors after the given database script and `seed_data.sql`.

## The API

78 endpoints under `/api`, plus `GET /health` at the root. Every endpoint returns one envelope: `{"ok": bool, "code": int, "message": str, "data": ...}`. `ok` is true exactly when `code` is 0. `code` is the Milestone 2 procedure's return code (0 to -9). Sessions are signed cookies holding `user_id` and `user_type`. `docs/api-contract.md` maps every endpoint to its Milestone 2 procedure, function or view, with the request body and response shape. See `backend/README.md` for the full backend guide.

## `sql/Team_117.sql` (our own SQL)

Run after the given database script and `seed_data.sql`. It adds two read-only helpers the given SQL does not provide: `h_ProductCategories` (the categories to browse by) and `h_MyFavoriteBusinesses`. It also fixes the given `Reinstate_Business`: the given `Suspend_Business` deactivates every product of the business, but the given `Reinstate_Business` only flips the business back to Active and never reactivates the products, so a reinstated business looked Active yet sold nothing (the customer business dialog showed "0 products you can order"). The fix keeps the original checks (-1 unknown business, -3 not a Super Admin, -4 not Suspended) and reactivates the products. Note it reactivates all of the business's products, including any that were unavailable before the suspension; the partner can toggle those off again from the products page.

## Project structure

- `backend/` — FastAPI app (Mohamed). `main.py`, `db.py` (the only place that talks to SQL Server), `auth.py`, `messages.py`, `models.py`, `routers/` (auth, shared, admin, partner, rider, customer), `test_api.py`, `requirements.txt`, `requirements-lock.txt`, `.env.example`. See `backend/README.md`.
- `frontend/` — Next.js app. `app/` holds the landing page and the four role sections (`admin`, `customer`, `partner`, `rider`), each with `(app)` pages and `(auth)` login/register; `components/` holds the shared layout and the per-role workspaces; `lib/` holds the API client and formatting helpers.
- `sql/` — `MS3_Database_Solution.sql` (the given Milestone 2 script), `seed_data.sql` (the given seed data), `Team_117.sql` (our helpers and the reinstate fix).
- `docs/` — `api-contract.md`, every endpoint mapped to its Milestone 2 procedure, function or view.

## Known caveats (verified, not blockers)

- Open the frontend at `http://localhost:3000`, not `http://127.0.0.1` (CORS only allows `localhost`).
- In dev mode, the Next.js overlay badge sits over the admin sidebar Log out button at the bottom left. It is a dev-only overlay and does not appear in a production build.
- Cancelling an order shows the refund amount in the confirm dialog. For non-Cash payments the refund is credited to the customer's wallet; for Cash orders the database records the refund on the payment instead (`h_RefundOrder` only credits the wallet for non-Cash methods), so the wallet balance does not change for a Cash refund.
- The backend test suite leaves its own test accounts and orders in the database (see "How to run it", step 2).

## Who does what

- **Mohamed Ahmed (leader)** — Backend and infrastructure (connection layer, login and session for all four user types, return-code messages, shared validation and helpers, general requirements 3.1) plus the shared layout/CSS and UI polish, the final `Team_117.zip`, and the run instructions in this README.
- **Adham Ahmed Oriby** — Admin component (3.2 + 3.3).
- **Karim Ahmed Elbehery** — Partner component (3.4a–d).
- **Adam Haitham Alreedy** — Rider component (3.4e–g).
- **Eyad Zein Elabdein** — Customer component (3.5 + 3.6).

Each person owns their part end to end: the API calls and the pages for it.
