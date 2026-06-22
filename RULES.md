# Subly Build Rules

## Brand Colors

### Core Colors

- Primary Brand Blue: `#2563EB`
- Bright Action Blue: `#3B82F6`
- Electric Blue Glow: `#60A5FA`
- Deep Navy: `#0F172A`
- Dark Surface: `#111827`
- Cyan / Teal Accent: `#2DD4BF`
- Soft Teal: `#5EEAD4`
- White: `#FFFFFF`
- Light Background: `#F8FAFC`
- Light Border: `#E5E7EB`

### Official Gradients

- Hero Gradient: `#0F172A` to `#2563EB` to `#3B82F6`
- Brand Gradient: `#2563EB` to `#3B82F6` to `#2DD4BF`
- Glow Gradient: `#60A5FA` to `#2563EB` to `#2DD4BF`

## Design Rules

- Build Subly as a premium digital marketplace, not a basic reseller website.
- Use the official brand colors and gradients above before introducing new colors.
- Keep interfaces clean, modern, and trustworthy.
- Build section by section and preserve existing working code unless the current task requires changing it.
- Do not rebuild unrelated pages when working on one section.
- Keep desktop, tablet, and mobile layouts polished.
- Use real icons where available. If an icon is unavailable, use the closest existing icon and note it.
- Avoid generic AI-looking purple-blue-only designs. Subly should feel branded, sharp, and intentional.

## Security Rules

- Never expose private keys, Supabase service role keys, API secrets, wallet private keys, or admin-only credentials in frontend code.
- Public frontend environment variables must only use safe public keys.
- Admin features must eventually be protected by real backend role checks, not only localStorage or a frontend passcode.
- Orders, payment proofs, wallet deposits, promo changes, and product edits must eventually be stored and verified through the backend.
- Never trust client-side totals, order statuses, wallet balances, promo discounts, or payment confirmations in production.
- Payment proof uploads should eventually go to secure storage such as Supabase Storage or Cloudinary, with size and type validation.
- Use clear success and failure messages for all important user and admin actions.
- Do not delete user data or reset important state unless the user explicitly asks for it.
- Do not commit `.env` files or secrets.

## Building Process

1. Work one section at a time.
2. Read the existing code before editing.
3. Keep the requested section scoped and avoid touching unrelated routes.
4. Match the chosen reference layout, spacing, typography, icons, colors, and interaction style as closely as possible.
5. Preserve working business logic unless the task specifically asks to change it.
6. After edits, run lint or build when practical.
7. Report exactly what changed and whether verification passed.

## Current Product Direction

Subly is moving toward a full marketplace platform with:

- Premium homepage.
- Product catalog.
- Product detail pages.
- Cart and checkout.
- Manual payment flows for bank transfer, USDT, WhatsApp, and Telegram.
- Subly Points wallet system.
- User dashboard, profile, settings, orders, and referrals.
- Admin dashboard for products, promos, orders, and wallet funding review.
- Future Supabase production backend for auth, orders, admin roles, storage, payments, and secure data ownership.
