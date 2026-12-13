// The connection to the Polysocial platform's Truth API, from this site's backend.
//
//   POLYSOCIAL_API_URL   the platform, default https://ramith.xyz
//   POLYSOCIAL_API_KEY   this brand's key, issued in the platform's /admin > Brands
//   POLYSOCIAL_BRAND_ID  this brand's id on the platform, default "luna-glow"
//
// Purchases go to <platform>/api/truth/conversions (lib/conversions.js), and the catalog to
// <platform>/api/truth/catalog (syncCatalog below, from /admin > Polysocial). The product
// pages load the chat button from <platform>/truth/embed.js (assets/js/polysocial.js).
import { PRODUCTS, CURRENCY } from "./catalog.js";

export const platformUrl = () => (process.env.POLYSOCIAL_API_URL || "https://ramith.xyz").replace(/\/+$/, "");
export const brandId = () => process.env.POLYSOCIAL_BRAND_ID || "luna-glow";

// Where purchase events go. POLYSOCIAL_CONVERSIONS_URL still wins when set.
export function conversionsUrl() {
  if (process.env.POLYSOCIAL_CONVERSIONS_URL) return process.env.POLYSOCIAL_CONVERSIONS_URL;
  return process.env.POLYSOCIAL_API_KEY ? `${platformUrl()}/api/truth/conversions` : null;
}

// The catalog as the platform's Truth chat sees it: what each product is, what it's made of
// and how to use it, so the chat can describe it from the brand's own data.
export function catalogPayload(siteUrl) {
  const site = String(siteUrl || "").replace(/\/+$/, "");
  return {
    brand_id: brandId(),
    replace: true,
    products: PRODUCTS.map((p) => ({
      sku: p.sku,
      name: p.name,
      category: p.category,
      price: p.price,
      currency: CURRENCY,
      url: site ? `${site}/product?p=${p.slug}` : undefined,
      image: site ? `${site}/assets/img/products/${p.image}-1200.webp` : undefined,
      description: `${p.tagline} ${p.description}`,
      details: {
        size: p.size,
        compare_at_price: p.compareAt || undefined,
        benefits: p.benefits,
        [p.category === "Sets" ? "whats_inside" : "key_ingredients"]: p.ingredients.map(([name, what]) => `${name}: ${what}`),
        how_to_use: p.howTo,
      },
    })),
  };
}

export async function syncCatalog(siteUrl) {
  const key = process.env.POLYSOCIAL_API_KEY;
  if (!key) return { skipped: true };
  const res = await fetch(`${platformUrl()}/api/truth/catalog`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(catalogPayload(siteUrl)),
    // The platform processes each product as it stores the catalog (5 products took over
    // 10 seconds on 13 Dec 2026), so this waits up to a minute rather than giving up early.
    signal: AbortSignal.timeout(60000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
