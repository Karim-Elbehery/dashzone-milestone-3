## Course Instructors Assoc. Prof. Mervat Abuelkheir Dr. Mary Mohsen

MEDIA ENGINEERING AND TECHNOLOGY

Databases I · Winter 2026

## MILESTONE 3

Project Description

## Local Business Delivery and Fulfillment Management System

SUBMISSION

03/12/2026 (11:59 PM)


## Table of Contents


## 1. Important Guidelines

This description is subject to minor changes that will be announced on CMS. Check CMS periodically.

## What you build

In this milestone you implement a web application with a user interface that connects to the Milestone 2 database and performs the functionalities of the project through web pages. The database is given to you: your work is the front end and its connection to the database.

- We give you the full implementation of Milestone 2 on CMS: the database script and seed_data.sql. Run the script, then seed_data.sql, and connect your website to that database. The seed data has a Super Admin account to sign in with (username mona.hassan, password Pass@001).

- You can use ASP.NET following the guide, or any other web technology you prefer. The database stays on SQL Server. (https://drive.google.com/drive/folders/17DRsu8PaIIQ8IgiOb7f3l2xnU_i7gyoq) (https://www.youtube.com/watch?v=jFy1ThaVGPY) [URL 🔗](https://drive.google.com/drive/folders/17DRsu8PaIIQ8IgiOb7f3l2xnU_i7gyoq)

- Every action on the website calls the matching Milestone 2 procedure, function or view (named under Uses in each requirement). Do not rewrite the business logic of Milestone 2 in the website code.

- Besides the Milestone 2 objects, the script has helper views and functions for the pages (Table 3.2), for example to list the zones, my products or the items of my cart. If a page needs something more, add your own helper.

## Team work and grading

- The whole team gets the same grade. Split the work between you however you like.

- There is a bonus for exceptional user interface designs.

## 2. Deliverables and Submission

Submit one .zip file named after your team number (e.g. Team_10.zip) through the CMS link. It contains:

- 1. Source code of the website: all the source code files needed to run the project.

- 2. SQL script of your own helpers, only if you added any (e.g. Team_10.sql). It must run without errors after the given database script and seed_data.sql.

## Submission guidelines

- The deadline of submission for this milestone is Thursday 3rd of December 2026 at 11:59 p.m.

- No late submissions will be accepted under any circumstances, and no email submissions.


## 3. Web Application Components

The website has three components: The Admin Component, the Partner and Rider Component and the Customer Component. Under Uses, each requirement names the Milestone 2 items it calls (section numbers of the Milestone 2 description).

## 3.1 General Requirements (all pages)

These requirements apply to every page.

- a) You have to show whether any action on the website was successful or not. In case of an unsuccessful action, notify the user with the reason and the steps needed to correct the action. Use the return code of the Milestone 2 procedure (Table 3.1) to choose the message; never show a raw SQL error or a bare error code.

- b) The items of each component are integrated with each other, and all components are integrated together. The user navigates through links, buttons and menus of the website and not by changing the URL.

- c) The website opens on a start page with Login and Register for each user type (admins only log in). After login, every user land on a home page of his or her type, with a Log out button on every page. Pages of a user type open only for a signed-in user of that type.

- d) The website remembers who is signed in: users never type their own ID, and they only see and change their own records (my business, my products, my addresses, my carts, my orders, my deliveries).

- e) When a value must be an existing record (a zone, a business, a product, an address, a card, a voucher), the user picks it from a list that shows names, not only IDs. Forms check the input before calling the database (required fields, numbers, dates, 11-digit phone, 16-digit card) and hide passwords.

- f) Actions that cannot be undone (blacklisting, suspending, cancelling an order, deleting an address) ask the user to confirm first and say what will happen.

*Table 3.1 Return codes and the message the website shows*

| Code Meaning |   | Example of the message shown to the user |
| --- | --- | --- |
| 0 | Success | The voucher SUMMER10 was issued to Mona Ali. |
| -1 | Invalid input | The discount must be between 0 and 50% of the price. Enter a smaller |
|   |   | amount. |
| -2 | Duplicate | This promo code already exists. Choose another code. |
| -3 | Not allowed | Your account is blacklisted, so you cannot check out. Contact support. |
| -4 | Wrong status | This order cannot be cancelled because a part of it was already picked up. |
| -5 | Zone mismatch | This business does not deliver to your active address. Change your active |
|   |   | address or choose another business. |
| -6 | Limit exceeded | You can order at most 10 of one product. Lower the quantity. |
| -7 | Payment cannot be | Your wallet balance is not enough. Choose Cash or Card. |
|   | made |   |
| -8 | No available rider | No rider is available in your zone right now. Try again in a few minutes. |
| -9 | Nothing to process | Your cart is empty. Add products before checking out. |

The messages are examples: name the problem in the user's words and say how to fix it. A login function that returns 0 shows "Wrong username or password".


*Table 3.2 Helpers in the given database script*

| Helper | What it gives |
| --- | --- |
| h_GetUserId(username) | The user_id of the signed-in user, after a successful login function. |
| h_ZoneList | All zones with their delivery fees, for every zone list. |
| h_AdminProfile(admin_id), | The admin home page; all admins for Assign_Admin_Zone. |
| h_AdminList |   |
| h_CustomerList | The customers to choose from when issuing a voucher or blacklisting. |
| h_BlacklistedCustomers | Blacklisted customers, the reason and the admin who can lift it. |
| h_SuspendedBusinesses | Suspended businesses with their suspension reasons. |
| h_MyBusiness(partner_id), | The partner's business with its status, suspension reason and phones. |
| h_BusinessPhones(business_id) |   |
| h_MyProducts(partner_id) | All products of the partner's business, available or not. |
| h_RiderProfile(rider_id) | The rider home page with the current availability. |
| h_CustomerProfile(customer_id) | The customer home page: name, wallet balance and active address. |
| h_MyAddresses(customer_id), | My addresses; my cards with the last 4 digits only. |
| h_MyCards(customer_id) |   |
| h_MyActiveCart(customer_id), | The Active cart of my active address and its items with prices. |
| h_CartItems(cart_id) |   |
| h_MyVouchers(customer_id) | My vouchers that can still be used. |
| h_BusinessDetails(business_id), | The business page: details, open now, rating and available products. |
| h_BusinessProducts(business_id) |   |
| h_OrderSubOrders(order_id) | The parts of an order with their rider, times and progress. |


## 3.2 Admin Component: Accounts and governance

The website offers the following functionalities to any signed-in Admin.

a) Log in using my username and password. My home page shows my name, my role and, for a Zone Admin, my zone. Functionalities that only a Super Admin can use are hidden for a Zone Admin. Uses: AdminLoginValidation (4.3.g)

- b) View the businesses awaiting approval and approve or reject each one from the same page. Uses: PendingBusinessApprovals (4.2.e), Approve_Business (4.4.b), Reject_Business (4.4.c)

- c) Suspend an Active business with a reason, and reinstate a Suspended one (Super Admin only). Browse all business profiles filtered by status and type. Uses: allBusinessProfiles (4.2.a), Suspend_Business (4.4.d), Reinstate_Business (4.4.e)

- d) Create a new admin and assign or move a Zone Admin to a zone (Super Admin only). Uses: Create_Admin (4.4.a), Assign_Admin_Zone (4.4.h)

- e) Issue a voucher to a customer and view all active vouchers. Uses: Issue_Voucher (4.4.i), ActiveVouchers (4.2.d)

- f) Blacklist a customer with a reason, and lift a blacklist that I set. Uses: Blacklist_Customer (4.4.j), Lift_Customer_Blacklist (4.4.k)

## 3.3 Admin Component: Zones and platform insights

The website offers the following functionalities to any signed-in Admin. They are reached from the admin home page.

- a) Platform dashboard on the admin home page. Question: is the platform healthy today, and is anything wrong? Orders whose totals do not match are a warning that the admin must not miss.

Uses: Platform_Health_Snapshot (4.8.d), Reconcile_Order_Totals (4.8.b)

- b) View all zones with their delivery fees, create a zone and change a zone's fee (Super Admin only). Uses: Create_Zone (4.4.f), Update_Zone_Fee (4.4.g)

- c) Zone comparison. Question: which zone is strongest and which needs help? Compare the zones by businesses, orders, delivery speed and commission, for a date range I choose.

Uses: BusinessesPerZone (4.2.b), ZoneDeliveryPerformance (4.2.h), ZoneOrderReport (4.4.l)

- d) Revenue of a day. Question: where did the money of this day come from, and how much did the platform earn?

Uses: Daily_Revenue_Report (4.4.n)

- e) Riders. Question: who are the best riders of a period, and who is falling behind? Uses: TopRiders (4.4.m), RiderPerformanceSummary (4.2.f)

- f) Market. Question: what sells most on the platform, and which businesses do customers love or avoid? Uses: TopSellingProducts (4.2.g), BusinessRatingsSummary (4.2.c)

## 3.4 Partner and Rider Component

The website offers the following functionalities to the signed-in Partner and the signed-in Rider.

- a) Partner: Register as a partner and log in using my username and password.

Uses: Partner_Register (4.3.b), PartnerLoginValidation (4.3.e)


- b) Partner: Register my business (again, if it was Rejected) and always see where it stands: Pending, Active, Suspended with its reason, or Rejected. Update my hours and website and add a phone number.

Uses: Register_Business (4.5.a), Update_Business_Info (4.5.b), h_MyBusiness, h_BusinessPhones

- c) Partner: Manage my products: add or edit a product, deactivate or reactivate it, and set or remove its discount.

Uses: Upsert_Product (4.5.c), Toggle_Product_Status (4.5.d), Set_Product_Promotion (4.5.e)

- d) Partner: My business performance. Question: which products bring my revenue in a period, and what do customers think of me?

- Uses: BusinessSalesReport (4.5.f), BusinessFeedbackOverview (4.5.g)

- e) Rider: Register as a rider, log in using my username and password, and switch my availability.

Uses: Rider_Register (4.3.c), RiderLoginValidation (4.3.f), Set_Rider_Availability (4.7.a)

- f) Rider: My active deliveries. Question: what do I do next? Each delivery shows where it is in its journey, and I mark it as Picked Up or Delivered from there.

Uses: My_Active_Deliveries (4.7.b), Mark_Picked_Up (4.7.c), Mark_Delivered (4.7.d)

- g) Rider: My performance. Question: how much did I earn in a period, how fast am I, and how do customers rate me?

Uses: My_Earnings (4.7.e), My_Rating_Summary (4.7.f), My_Delivery_History (4.7.g)

## 3.5 Customer Component: Account, cart and checkout

The website offers the following functionalities to the signed-in Customer.

- a) Register as a customer and log in using my username and password. My home page shows my name, my active address and my wallet balance.

Uses: Customer_Register (4.3.a), CustomerLoginValidation (4.3.d)

- b) Manage my addresses: add, edit or delete an address and choose my active address.

Uses: Add_Customer_Address (4.6.a), Update_Delete_Customer_Address (4.6.b), Change_Active_Address (4.6.c)

- c) Save a card. Only the last 4 digits of a card number are ever shown.

Uses: Add_Card (4.6.d)

- d) Create a cart for my active address, add products with a quantity and an optional note, and remove products.

Uses: Create_Cart (4.6.e), Add_To_Cart (4.6.f), Remove_From_Cart (4.6.g)

- e) Check out my cart with a payment method and an optional voucher. Question: what exactly will I pay, and why? Before I confirm, I see how my total is built from each business, the delivery fees and the voucher discount.

Uses: Calculate_Voucher_Discount (4.6.h), Checkout_Cart (4.6.i), h_CartItems, h_MyCards, h_MyVouchers

## 3.6 Customer Component: Browsing, orders and feedback

The website offers the following functionalities to the signed-in Customer. They are reached from the customer home page.

- a) Search for businesses by name or browse them by product category, and open a business page with its details, whether it is open now, its rating and its available products.

Uses: Search_Platform (4.8.a), Nearby_Businesses_By_Category (4.8.c), BusinessRatingsSummary (4.2.c)


- b) Add a business or product to my favorites or remove it, view my favorite products and the products recommended for me.

Uses: Toggle_Favorite (4.6.o), My_Favorites (4.6.p), Recommended_Products (4.6.q)

- c) My orders. Question: where is my order now, and when will it arrive? Each part of an order shows its progress, and orders on the way show an estimated arrival that you predict from the data the database already has (for example the business's expected delivery time and the zone's real delivery times).

Uses: My_Order_History (4.6.n), ZoneDeliveryPerformance (4.2.h), h_OrderSubOrders

- d) Cancel an order (showing the amount that will be refunded) and reorder a past order to one of my addresses.

Uses: Cancel_Order (4.6.j), Reorder (4.6.k)

- e) Leave feedback for a delivered part of an order and rate its rider.

Uses: Submit_Feedback (4.6.l), Rate_Rider (4.6.m)
