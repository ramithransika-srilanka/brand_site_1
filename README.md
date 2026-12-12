# Luna Glow

A minimal skincare storefront for Luna Glow, with a small backend for orders and a mock checkout. Prices are in LKR. It is the first brand site for the Polysocial platform and uses the same stack as `trust-api-prototype`: static pages plus Vercel functions in `api/`, and Neon Postgres.

## Run it locally

Needs Node.js 20 or newer.

```sh
npm install
cp .env.example .env.local   # optional: set ADMIN_PASSWORD, DATABASE_URL
npm run dev                  # http://localhost:3000
npm test
```

Without `DATABASE_URL`, orders are kept in memory until the server stops.

## Pages (`public/`)

| Page | What it is |
|---|---|
| `/` | Home: hero, the essentials, the Daily Glow Ritual, journal, newsletter |
| `/shop` | All products, filter by category |
| `/product?p=<slug>` | Product page with details, ingredients, how to use, and the Truth API slot |
| `/checkout` | Contact, Sri Lankan address (25 districts), delivery, payment, promo code |
| `/order?id=…&key=…` | Order confirmation |
| `/about`, `/help` | Brand story; delivery, returns, FAQ, contact |
| `/admin` | Orders and conversion events (password: `ADMIN_PASSWORD`) |

The bag is a slide-out drawer kept in `localStorage`. Brand assets are in `public/assets/brand/` (logos as SVG, with the wordmark outlined, plus favicons). Fonts are Marcellus and Jost, self-hosted under the SIL Open Font License.

## Backend (`api/`, `lib/`)

| Endpoint | Purpose |
|---|---|
| `GET /api/products` | Catalog (`lib/catalog.js`) |
| `POST /api/checkout` `{action: "quote"}` | Prices the bag on the server: subtotal, promo, delivery, total |
| `POST /api/checkout` `{action: "place"}` | Validates, takes the mock payment, saves customer and order, runs the order-completed hook |
| `GET /api/orders?id&key` | One order, for the confirmation page |
| `POST /api/subscribe` | Newsletter signup |
| `POST /api/events` | Browser events (ViewContent, AddToCart, InitiateCheckout, Purchase) |
| `GET/POST /api/admin` | Orders list, status updates, conversion events, resend |

Tables (created on first use): `customers`, `orders`, `conversion_events`, `subscribers`.

**Pricing:** standard delivery LKR 450, free from LKR 8,000; next-day LKR 950 (Colombo, Gampaha, Kalutara only). Demo promo codes: `GLOW10` (10% off), `WELCOME500` (LKR 500 off over LKR 5,000).

**Mock payment** (`lib/payment.js`): card `4242 4242 4242 4242` is approved, `4000 0000 0000 0002` is declined, and cash on delivery leaves the payment pending. Only the card brand and last four digits are stored. To take real payments, replace `charge()` with a gateway such as PayHere and keep its return shape.

## Polysocial hooks

- **Customer identity.** Each browser gets a visitor id (`lg_vid`, like Meta's `_fbp`). A `?psclid=` on any landing URL is stored for 28 days (like `fbclid`). Both are saved on the order with the customer's email and phone (`assets/js/polysocial.js`).
- **Order completed.** `lib/hooks.js` → `onOrderCompleted(order)` runs after every order. Add follow-ups here, such as an order email or a WhatsApp confirmation.
- **Conversions API.** `lib/conversions.js` builds a Meta CAPI-style `Purchase` event: `event_id` is the order id, `user_data` has SHA-256 hashed email, phone, name, city and visitor id, plus the raw `psclid`, and `custom_data` has the value in LKR and the contents. Every event is saved to `conversion_events` first. When `POLYSOCIAL_CONVERSIONS_URL` is set, it is POSTed there as `{brand_id, data: [event]}` with `Authorization: Bearer POLYSOCIAL_API_KEY`. The browser sends its own `Purchase` with the same `event_id`, so the platform can drop the duplicate.
- **Truth API.** Product pages have `<div class="truth-slot" data-truth-sku="…">`. It stays hidden until `TRUTH.scriptUrl` in `assets/js/polysocial.js` is set. The embed is then loaded and `window.PolysocialTruth.mount(el, {brandId, sku, visitorId})` is called for each slot.

## Deploy (its own Vercel project)

1. On Vercel, choose **Add New → Project** and import `brand_site_1`. Set the Framework Preset to **Other** and leave the build settings empty (`vercel.json` serves `public/` with clean URLs).
2. Go to **Storage → Create Database → Neon**, and connect it to the project. This sets `DATABASE_URL`.
3. Under Environment Variables, add `ADMIN_PASSWORD`, then redeploy.
4. When the domain is ready, add it under **Settings → Domains**.
