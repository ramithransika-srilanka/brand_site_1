# Luna Glow

A minimal skincare storefront for Luna Glow, with a small backend for orders and a mock checkout. Prices are in LKR. It is the first brand site for the Polysocial platform and uses the same stack as `trust-api-prototype`: static pages plus Vercel functions in `api/`, and Neon Postgres.

## Run it locally

Needs Node.js 20 or newer.

```sh
npm install
cp .env.example .env.local   # optional: set DATABASE_URL, POLYSOCIAL_API_KEY
npm run dev                  # http://localhost:3000
npm test
```

Without `DATABASE_URL`, orders are kept in memory until the server stops.

## Pages (`public/`)

| Page | What it is |
|---|---|
| `/` | Home: hero, the essentials, the Daily Glow Ritual, journal, newsletter |
| `/shop` | All products, filter by category |
| `/product?p=<slug>` | Product page with details, ingredients, how to use, and "Check the truth" above "Add to bag" |
| `/checkout` | Contact, Sri Lankan address (25 districts), delivery, payment, promo code |
| `/order?id=…&key=…` | Order confirmation |
| `/about`, `/help` | Brand story; delivery, returns, FAQ, contact |
| `/admin` | Redirects to the brand's Ads Manager on the platform (`https://ramith.xyz/ads/`), where orders are managed |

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

Tables (created on first use): `customers`, `orders`, `conversion_events`, `subscribers`.

**Pricing:** standard delivery LKR 450, free from LKR 8,000; next-day LKR 950 (Colombo, Gampaha, Kalutara only). Demo promo codes: `GLOW10` (10% off), `WELCOME500` (LKR 500 off over LKR 5,000).

**Mock payment** (`lib/payment.js`): this is a prototype, so checkout asks for no card details. Pressing Pay places the order as paid and reports the purchase to Polysocial, and cash on delivery leaves the payment pending. To take real payments, replace `charge()` with a gateway such as PayHere and keep its return shape.

## Polysocial hooks

- **Orders in the Ads Manager.** The site has no admin of its own. `lib/store-sync.js` sends each order and newsletter signup to the platform (`POST /api/truth/store`, with the brand key), and once per server instance every order and subscriber so far plus a retry of unsent purchase events. The brand signs in to the platform's Ads Manager at `/ads/` to see orders, customers and events, and to mark orders shipped, delivered, cancelled or paid. The order's access key, visitor and click ids stay on this site.

- **Customer identity.** Each browser gets a visitor id (`lg_vid`, like Meta's `_fbp`). A `?psclid=` on any landing URL is stored for 28 days (like `fbclid`). Both are saved on the order with the customer's email and phone (`assets/js/polysocial.js`).
- **Order completed.** `lib/hooks.js` → `onOrderCompleted(order)` runs after every order. Add follow-ups here, such as an order email or a WhatsApp confirmation.
- **Conversions API.** `lib/conversions.js` builds a Meta CAPI-style `Purchase` event: `event_id` is the order id, `user_data` has SHA-256 hashed email, phone, name, city and visitor id, plus the raw `psclid`, and `custom_data` has the value in LKR and the contents. Every event is saved to `conversion_events` first, then POSTed to the platform's Truth API, `POLYSOCIAL_API_URL/api/truth/conversions` (default `https://ramith.xyz`), as `{brand_id, data: [event]}` with `Authorization: Bearer POLYSOCIAL_API_KEY`. The browser sends its own `Purchase` with the same `event_id`, so the platform drops the duplicate. The platform turns each purchase line into a verified purchase, matched to the shopper by their phone hash.
- **Catalog.** `lib/truth.js` sends the catalog (names, prices, descriptions, ingredients, how to use) to `POLYSOCIAL_API_URL/api/truth/catalog`, so the Truth chat describes products from the brand's own data. It runs on the first order after each deploy.
- **Truth API chat.** Every product page has a **Check the truth** button above **Add to bag** (`<div class="truth-slot" data-truth-sku="…">`, filled by `https://ramith.xyz/truth/embed.js`, see `TRUTH` in `assets/js/polysocial.js`). It opens the platform's Truth chat over the page: what verified buyers say about the product, how it fits what the shopper already bought (after signing in with an emailed code), and a chance to review their own purchases. The chat runs on the platform's domain in an iframe, so this site never sees it. The button and chat look the same on every brand: the coral Polysocial **Check the truth** button, styled by the platform.
- **For AI shopping agents.** `/.well-known/polysocial.json` points to the platform's evidence API for this brand: verified reviews per product, as JSON.

### Connect to the platform

1. In the platform's `/admin → Brands`, add Luna Glow with the id `luna-glow` and press **Issue key**.
2. Here, set `POLYSOCIAL_API_KEY` to that key (and `POLYSOCIAL_API_URL` if the platform isn't at `https://ramith.xyz`), then redeploy.
3. In the platform's `/admin → Brands`, press **Ads Manager password** and give it to the brand. The catalog, every earlier order and subscriber, and any unsent purchase events go to the platform on the next order or newsletter signup.

## Deploy (its own Vercel project)

1. On Vercel, choose **Add New → Project** and import `brand_site_1`. Set the Framework Preset to **Other** and leave the build settings empty (`vercel.json` serves `public/` with clean URLs).
2. Go to **Storage → Create Database → Neon**, and connect it to the project. This sets `DATABASE_URL`.
3. Under Environment Variables, add `POLYSOCIAL_API_KEY` (see above), then redeploy.
4. When the domain is ready, add it under **Settings → Domains**.
