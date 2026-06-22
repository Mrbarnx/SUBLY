# Subly Supabase Production Map

This file is the future backend checklist for Subly. For now, most of the app is screen building and local demo behavior. Before full production, the items below should move from browser storage and demo state into Supabase or another real backend.

## Current Situation

Subly currently has polished frontend screens for:

1. Homepage.
2. Shop catalog.
3. Product detail.
4. Cart.
5. Checkout.
6. Order success and failed screens.
7. Auth screens.
8. Dashboard.
9. Orders page.
10. Profile.
11. Settings.
12. Wallet and Subly Points.
13. Referrals.
14. Admin dashboard.
15. Promo code management.

Many screens are connected locally with `localStorage`. This is good for UI building, but it is not production ready because each browser has its own private data.

## Why Supabase Is Needed

Supabase will make Subly work after deployment because the data will live online, not only on your PC or inside one browser.

Production needs Supabase for:

1. Shared product catalog.
2. Real user accounts.
3. Secure admin access.
4. Customer orders.
5. Payment proof uploads.
6. Wallet and Subly Points balances.
7. Promo code rules.
8. Profile photos.
9. Product images.
10. Dashboard data.
11. Order status updates.
12. Referrals.
13. Audit logs.
14. Public homepage trending products.

## Local Systems To Replace

### Products

Current files:

1. `src/productData.js`
2. `src/AdminDashboard.jsx`
3. `src/ShopPage.jsx`
4. `src/HeroSection.jsx`
5. `src/ProductDetailPage.jsx`
6. `src/CartPage.jsx`
7. `src/CheckoutPage.jsx`
8. `src/DashboardPage.jsx`

Current storage:

1. `sublyAdminProductsV2`

Move to Supabase:

1. `products` table.
2. Product categories.
3. Product name.
4. Slug.
5. Description.
6. Features.
7. Includes.
8. Duration.
9. Price in NGN.
10. Old price in NGN.
11. Badge.
12. Status.
13. Stock.
14. Availability type.
15. Visual type.
16. Product image URL.
17. Image fit.
18. Image position.
19. Featured flag.
20. Best value flag.
21. Popular score.
22. Trending score.
23. Active flag.
24. Delivery text.
25. Created date.
26. Updated date.

Production behavior:

1. Homepage Popular Tools reads from Supabase.
2. Shop reads from Supabase.
3. Product detail reads from Supabase by slug.
4. Admin edits update Supabase.
5. Stock changes update for all visitors.
6. Out of stock status is shared across the whole site.

## Homepage Trending Tools

Current file:

1. `src/HeroSection.jsx`

Current behavior:

1. The homepage Popular Tools row now reads from the shared product catalog hook.
2. It sorts products by popularity locally.

Move to Supabase:

1. Add `trending_score` to products.
2. Homepage fetches top active in-stock products ordered by `trending_score`.
3. If `trending_score` is empty, fallback to `popular`.

Monthly update plan:

1. Track views, clicks, cart adds, checkout starts, and purchases.
2. Store these events in a `product_events` table.
3. Run a scheduled monthly job.
4. Recalculate `trending_score`.
5. Homepage updates automatically after the database changes.

Suggested scoring:

```text
trending_score =
views * 1
+ product_clicks * 3
+ add_to_cart * 6
+ checkout_started * 8
+ paid_orders * 15
+ admin_boost
```

## Product Images

Current files:

1. `src/AdminDashboard.jsx`
2. `src/imageTools.js`
3. `src/productData.js`

Current behavior:

1. Admin can upload product images.
2. Images are converted into browser data URLs.
3. Data URLs stay local to one browser.

Move to Supabase:

1. Supabase Storage bucket named `product-images`.
2. Upload image file to storage.
3. Save public image URL or signed image path in `products.image_url`.
4. Validate file type.
5. Compress large images before or during upload.
6. Keep `image_fit` and `image_position` in the product row.

Production rules:

1. Product card images should use wide images.
2. Best size: `1200 x 800` or `1600 x 1000`.
3. Use WebP or JPG.
4. Use PNG only when transparency is needed.
5. Enforce max upload size.

## Promo Codes

Current files:

1. `src/promoCodes.js`
2. `src/AdminDashboard.jsx`
3. `src/CartPage.jsx`
4. `src/CheckoutPage.jsx`
5. `src/OrderResultPage.jsx`

Current storage:

1. `sublyAdminPromos`

Move to Supabase:

1. `promo_codes` table.
2. Code.
3. Label.
4. Type.
5. Value.
6. Minimum subtotal.
7. Maximum discount.
8. Active state.
9. Start date.
10. End date.
11. Usage limit.
12. Usage count.
13. Per user limit.
14. Created by admin.
15. Created date.
16. Updated date.

Production behavior:

1. Cart validates promo code through backend logic.
2. Checkout revalidates promo code before creating an order.
3. User cannot edit totals in the browser.
4. Admin can create, pause, edit, and delete promo codes.
5. Promo usage is tracked.

## Cart

Current files:

1. `src/CartPage.jsx`
2. `src/CheckoutPage.jsx`

Current storage:

1. `sublyCartItems`

Recommended production path:

1. Guest cart can stay in browser storage for convenience.
2. Logged in user cart should sync to Supabase.
3. Checkout should validate cart items against current product prices and stock.
4. Backend should calculate final total.

Possible tables:

1. `carts`
2. `cart_items`

Important:

1. Never trust cart totals from the browser.
2. Never trust quantity from the browser without checking stock.

## Orders

Current files:

1. `src/orderStorage.js`
2. `src/CheckoutPage.jsx`
3. `src/OrderResultPage.jsx`
4. `src/OrdersPage.jsx`
5. `src\DashboardPage.jsx`
6. `src\AdminDashboard.jsx`

Current storage:

1. `sublyOrders`

Move to Supabase:

1. `orders` table.
2. `order_items` table.
3. `order_status_events` table.

Order fields:

1. Order ID.
2. User ID.
3. Customer email.
4. Customer phone.
5. Currency.
6. Subtotal.
7. Discount.
8. Total.
9. Payment method.
10. Payment reference.
11. Receipt file path.
12. Status.
13. Admin note.
14. Customer note.
15. Delivery estimate.
16. Created date.
17. Updated date.

Order item fields:

1. Order ID.
2. Product ID.
3. Product name snapshot.
4. Quantity.
5. Unit price snapshot.
6. Total price snapshot.
7. Delivery details.

Order statuses:

1. Payment Review.
2. Payment Confirmed.
3. Processing.
4. Delivered.
5. Refunded.
6. Failed.

Production behavior:

1. User places order.
2. Order is saved in Supabase.
3. Admin sees order in admin dashboard.
4. Admin marks payment confirmed.
5. User dashboard and orders page update.
6. Admin marks processing.
7. User sees delivery is being prepared.
8. Admin marks delivered.
9. User sees delivered order.
10. Delivered order can reveal access credentials or delivery notes if needed.

## Payment Methods

Current screens include:

1. Bank transfer.
2. USDT.
3. WhatsApp.
4. Telegram.
5. Subly Points.

Move to Supabase:

1. `payment_methods` table.
2. `payment_proofs` table.
3. `orders.payment_method`.
4. `orders.payment_status`.

Bank transfer needs:

1. Bank name.
2. Account name.
3. Account number.
4. Amount.
5. Order ID.
6. Receipt upload.
7. Admin review.

USDT needs:

1. Network name.
2. Wallet address.
3. Minimum confirmation rules.
4. Transaction hash field.
5. Receipt screenshot upload.
6. Admin review.

WhatsApp and Telegram need:

1. Pre-filled message.
2. Order ID.
3. Product list.
4. Quantity.
5. Total price.
6. Currency.
7. Customer contact.

Subly Points need:

1. User must be logged in.
2. Backend checks points balance.
3. Backend deducts points.
4. Order is created.
5. Transaction is stored.

Important:

1. Payment confirmed must only be set by admin or trusted backend automation.
2. Customer uploads are proof, not final confirmation.
3. Admin dashboard should always show the order ID so you can match payment to a user.

## Receipt Uploads

Current files:

1. `src/CheckoutPage.jsx`
2. `src/WalletPage.jsx`
3. `src/AdminDashboard.jsx`

Current behavior:

1. Receipt file name may be saved locally.
2. File itself is not securely stored for production.

Move to Supabase:

1. Storage bucket named `payment-proofs`.
2. Store bank transfer receipts.
3. Store USDT screenshots.
4. Store wallet funding receipts.
5. Link uploaded proof to `orders` or `points_transactions`.

Production rules:

1. Allow images and PDF.
2. Enforce max file size.
3. Store uploaded file path.
4. Only the owner and admin should access it.
5. Admin can approve or reject payment proof.

## Wallet And Subly Points

Current files:

1. `src/pointsStorage.js`
2. `src/WalletPage.jsx`
3. `src/AdminDashboard.jsx`
4. `src/CheckoutPage.jsx`

Current storage:

1. `sublyPointsBalance`
2. `sublyPointsTransactions`

Move to Supabase:

1. `wallets` table.
2. `points_transactions` table.

Wallet fields:

1. User ID.
2. Points balance.
3. Total deposited.
4. Total spent.
5. Updated date.

Transaction fields:

1. Transaction ID.
2. User ID.
3. Type.
4. Amount in USD.
5. Points amount.
6. Payment method.
7. Receipt path.
8. Status.
9. Admin note.
10. Created date.
11. Updated date.

Subly Points rule:

1. `5 USD = 50 Subly Points`.
2. Points equal deposit amount multiplied by `10`.
3. Minimum deposit is `5 USD`.
4. Maximum deposit is `500 USD`.
5. Minimum and maximum should display in the user's selected currency.

Production behavior:

1. User submits points purchase request.
2. Admin reviews payment proof.
3. Admin approves transaction.
4. Backend adds points to the user's wallet.
5. User sees updated balance.
6. User can pay with Subly Points at checkout.
7. Backend deducts points only after order creation succeeds.

## Authentication

Current files:

1. `src/authState.js`
2. `src/AuthScreens.jsx`
3. `src/App.jsx`
4. `src/AccountShell.jsx`
5. `src/ProfilePage.jsx`
6. `src/SettingsPage.jsx`
7. `src/DashboardPage.jsx`

Current storage:

1. `sublyAuthUser`

Move to Supabase:

1. Supabase Auth.
2. Email and password login.
3. Phone number stored in profile.
4. Password reset.
5. OTP or email verification.
6. Session management.
7. Protected routes.

Production behavior:

1. Signup creates Supabase auth user.
2. Signup creates profile row.
3. Login uses Supabase Auth.
4. Logout ends Supabase session.
5. Dashboard only shows for logged in users.
6. Profile and settings only show for logged in users.
7. After login or signup, user returns to intended page.

## User Profiles

Current files:

1. `src/ProfilePage.jsx`
2. `src/SettingsPage.jsx`
3. `src/authState.js`

Move to Supabase:

1. `profiles` table.
2. Profile image storage bucket.
3. Avatar icon choice.
4. Name.
5. Email.
6. Phone.
7. Country code.
8. WhatsApp alerts preference.
9. Email updates preference.
10. Restock alerts preference.
11. Category interests.

Profile image production rules:

1. Use square images.
2. Best size: `800 x 800` or `1000 x 1000`.
3. Use WebP or JPG.
4. Compress before saving.
5. Store in Supabase Storage or Cloudinary.
6. Save public path or signed path in `profiles.avatar_url`.

## Referrals

Current file:

1. `src/ReferralsPage.jsx`

Move to Supabase:

1. `referrals` table.
2. Referral code per user.
3. Referred user ID.
4. Reward status.
5. Reward amount.
6. Created date.

Production behavior:

1. User gets unique referral link.
2. New signup stores referrer ID.
3. Admin or backend confirms reward after eligible purchase.
4. User sees referral stats.

## Admin Dashboard

Current file:

1. `src/AdminDashboard.jsx`

Current storage:

1. Local passcode session using `sublyAdminUnlocked`.
2. Product edits in localStorage.
3. Promo edits in localStorage.
4. Orders in localStorage.
5. Wallet funding requests in localStorage.

Move to Supabase:

1. Real admin role.
2. Row Level Security policies.
3. Admin only product management.
4. Admin only promo management.
5. Admin only order status updates.
6. Admin only wallet approvals.
7. Admin audit logs.

Admin role plan:

1. Use Supabase Auth for login.
2. Add `role` field in `profiles`.
3. Only your account gets `admin`.
4. Protect admin route on frontend.
5. Protect admin actions with Supabase RLS and backend functions.

Admin audit logs:

1. Product created.
2. Product updated.
3. Product deleted.
4. Promo created.
5. Promo updated.
6. Promo deleted.
7. Order marked payment confirmed.
8. Order marked delivered.
9. Wallet deposit approved.
10. Wallet deposit rejected.

## Notifications

Current files:

1. `src/notifications.js`
2. `src/ToastCenter.jsx`

Current behavior:

1. Frontend toast messages.

Move to Supabase later:

1. `notifications` table.
2. User notification list.
3. Admin notification list.
4. Order update alerts.
5. Wallet update alerts.
6. Support message alerts.

Frontend toast should remain for instant feedback, but important notifications should also be saved in the database.

## Currency

Current file:

1. `src/currency.js`

Current storage:

1. `sublyCurrency`
2. `sublyCurrencyRates`

Current behavior:

1. Rates are fetched from a public exchange rate API.
2. User currency is saved locally.
3. Product prices are stored in NGN.
4. Displayed prices convert from NGN.
5. The default display currency is USD unless the user manually selects another currency.

Production recommendation:

1. Keep user currency preference in localStorage for guests.
2. Save user currency preference in profile for logged in users.
3. Use a backend scheduled function to refresh exchange rates.
4. Store rates in a `currency_rates` table.
5. Frontend reads cached rates from Supabase.

Important:

1. Product base prices should remain in NGN.
2. Checkout should save the currency and rate used at time of order.
3. Backend should calculate final totals.
4. If a logged in user changes currency, production should save that preference on the profile.

## Lead Capture

Current file:

1. `src/App.jsx`

Current storage:

1. `sublyLeadCaptured`

Move to Supabase:

1. `leads` table.
2. Email.
3. Source.
4. Captured date.
5. Optional campaign.

Production behavior:

1. Visitor submits email.
2. Email saves in Supabase.
3. Local browser can still remember that modal was shown.

## Contact And Support

Current file:

1. `src/whatsapp.js`

Current behavior:

1. WhatsApp links generate pre-filled messages.
2. Telegram flow is planned for checkout.

Production recommendation:

1. Keep WhatsApp and Telegram deep links.
2. Save support requests in a `support_tickets` table later.
3. Link support ticket to user and order when available.
4. Include order ID in every support message.

## Suggested Supabase Tables

Start with these:

1. `profiles`
2. `products`
3. `product_categories`
4. `product_events`
5. `promo_codes`
6. `orders`
7. `order_items`
8. `order_status_events`
9. `payment_methods`
10. `payment_proofs`
11. `wallets`
12. `points_transactions`
13. `referrals`
14. `notifications`
15. `leads`
16. `currency_rates`
17. `admin_audit_logs`
18. `support_tickets`

## Suggested Storage Buckets

1. `product-images`
2. `profile-images`
3. `payment-proofs`
4. `support-attachments`

## Row Level Security Plan

Use RLS before going live.

Basic rules:

1. Everyone can read active products.
2. Only admins can create, edit, or delete products.
3. Everyone can read active promo codes only through safe validation logic.
4. Users can read only their own orders.
5. Users can create their own orders.
6. Only admins can update order statuses.
7. Users can read only their own wallet.
8. Users can create their own wallet funding request.
9. Only admins can approve wallet funding.
10. Users can read and edit only their own profile.
11. Only admins can read admin audit logs.

## Edge Functions Needed Later

Use Supabase Edge Functions for actions that must not trust the browser.

Recommended functions:

1. `create-order`
2. `validate-promo`
3. `confirm-order-payment`
4. `mark-order-delivered`
5. `approve-wallet-deposit`
6. `reject-wallet-deposit`
7. `spend-subly-points`
8. `refresh-currency-rates`
9. `calculate-trending-products`
10. `upload-payment-proof`

## Monthly Trending Automation

Goal:

Update homepage trending tools every 30 days without your PC.

How:

1. Store product activity in Supabase.
2. Use Supabase scheduled functions or a cron service.
3. Run `calculate-trending-products` once every 30 days.
4. Save new `trending_score` values into products.
5. Homepage automatically reads the new ranking.

This will still work after deployment because the job runs online, not on your computer.

## Deployment Notes

When deploying live:

1. Use Vercel, Netlify, or another host for the frontend.
2. Use Supabase for database, auth, and storage.
3. Add only public Supabase anon key to frontend environment variables.
4. Never expose Supabase service role key in frontend.
5. Keep service role key only in secure server functions.
6. Turn on RLS.
7. Test all user flows on a deployed preview.
8. Test admin actions on a deployed preview.
9. Test mobile layout after backend connection.

## Recommended Build Order

When screens are done, connect Supabase in this order:

1. Supabase project setup.
2. Auth and profiles.
3. Products table.
4. Product images storage.
5. Shop, homepage, and product detail data.
6. Cart validation.
7. Orders and order items.
8. Payment proof uploads.
9. Admin order management.
10. Promo codes.
11. Wallet and Subly Points.
12. Referrals.
13. Notifications.
14. Monthly trending automation.
15. Audit logs and final security hardening.

## Prompt To Use Later

```text
Connect Subly to Supabase for production.

Keep the current UI and routes.
Replace localStorage demo systems with Supabase.
Start with auth, profiles, products, product images, orders, promos, wallet points, payment proofs, and admin roles.
Use Row Level Security.
Do not expose service role keys in the frontend.
Keep product base prices in NGN.
Homepage Popular Tools should read active in-stock products from Supabase and sort by trending_score, then popular.
Admin dashboard should update Supabase so all users see changes after deployment.
Keep browser localStorage only for guest cart, selected currency, and non-sensitive UI preferences.
```

## Keep Local For Now

During screen building, it is fine to keep these local:

1. Guest cart.
2. Selected currency.
3. Exchange rate cache.
4. Lead modal dismissed state.
5. Demo auth state.
6. Demo admin edits.
7. Demo orders.
8. Demo wallet transactions.

Before production, replace anything sensitive, shared, financial, or admin-controlled with Supabase.
