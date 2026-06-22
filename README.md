# Subly Landing Page

A modern, conversion-focused landing page for **Subly Digital Store** built with **React + Vite + Tailwind CSS**.

This project includes:
- Brand-focused landing UI with responsive layout
- Floating glass navbar
- Interactive hero effects and subtle motion
- Policy/document links
- Lead capture modal shown on first visit
- Form validation (name, email, country code, phone)
- Disposable email blocking
- Bot protection with Cloudflare Turnstile
- Data storage with Supabase

---

## Features

### UI/UX
- Premium dark SaaS-style design
- Responsive layout for mobile, tablet, and desktop
- Card hover effects, button depth effects, glow accents
- Mobile navbar with collapsible menu
- Public shop, product detail, cart, checkout, and order result screens
- Auth screens and dashboard shell for account workflows

### Lead Capture Modal (Mandatory First Visit)
- Appears once per browser using localStorage
- Collects:
  - Full name
  - Country code
  - Phone number
  - Email
- Country selector includes world country codes
- Field-level inline error messages (red) when invalid
- Trust copy + value proposition built into modal
- Turnstile bot check before submit

### Validation & Safety
- Name: letters/spaces only
- Phone: numeric input + international validation
- Email: valid format + disposable domain blocking
- Consent checkbox required

### Backend Integration
- Supabase insert into `lead_captures` table
- Captures metadata:
  - source
  - page path
  - user agent
  - timestamps (DB-side)

---

## Tech Stack

- React 19
- Vite 7
- Tailwind CSS 4
- Supabase JS client
- Cloudflare Turnstile
- libphonenumber-js
- countries-list
- disposable-email-domains

---

## Project Structure

```bash
subly-landing/
  public/
  src/
    components/
      LeadCaptureModal.jsx
      SublyLogo.jsx
    lib/
      supabaseClient.js
    App.jsx
    HeroSection.jsx
    ShopPage.jsx
    ProductDetailPage.jsx
    CartPage.jsx
    CheckoutPage.jsx
    OrderResultPage.jsx
    AuthScreens.jsx
    DashboardPage.jsx
    index.css
  .env.example
  package.json
  vite.config.js
```

---
<img width="1584" height="764" alt="image" src="https://github.com/user-attachments/assets/5c8459da-b643-4a9e-bdaf-8c736fb9cb71" />

## Getting Started

### 1. Clone the repository
```bash
 git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME/subly-landing
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create environment file
Create `.env` in `subly-landing/` and add:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_TURNSTILE_SITE_KEY=
```

### 4. Run locally
```bash
npm run dev
```

---

## Supabase Setup

### Create table
Run in Supabase SQL editor:

```sql
create table if not exists public.lead_captures (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  full_name text not null,
  phone_number text not null,
  email text not null,
  wants_updates boolean default false,
  consent boolean not null default false,
  source text,
  page_path text,
  user_agent text
);
```

### Enable RLS + insert policy
```sql
alter table public.lead_captures enable row level security;

create policy "Allow anon insert lead captures"
on public.lead_captures
for insert
to anon
with check (true);
```

---

## Cloudflare Turnstile Setup

1. Go to Cloudflare Dashboard -> Turnstile
2. Create widget
3. Add hostnames (`localhost` for local dev, plus your production domain)
4. Copy **Site Key** to:
   - `VITE_TURNSTILE_SITE_KEY`
5. Keep Turnstile secret key server-side only (never in frontend env)

---

## Build

```bash
npm run build
```

---

## Notes for Public Usage

- This repo is open for learning, customization, and deployment.
- If you use this project publicly, please replace:
  - branding
  - contact links
  - legal/policy text
  - API/env keys
- Never commit real secrets to GitHub.

---

## If You Want to Use This Code

1. Fork or clone the repository
2. Configure your own `.env`
3. Connect your own Supabase project
4. Connect your own Turnstile widget
5. Replace WhatsApp links and business content
6. Deploy (Vercel / Netlify / your preferred host)

---

## License

Recommended: add an MIT license file if you want others to freely reuse this code.

``
## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
