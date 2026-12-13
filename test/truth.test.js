// The connection to the Polysocial Truth API (lib/truth.js), with the platform faked.
import { test } from "node:test";
import assert from "node:assert/strict";
import { placeOrder } from "../lib/checkout.js";
import { catalogPayload } from "../lib/truth.js";
import { PRODUCTS } from "../lib/catalog.js";

const calls = [];
globalThis.fetch = async (url, init) => {
  calls.push({ url: String(url), auth: init.headers.Authorization, body: JSON.parse(init.body) });
  return Response.json({ upserted: PRODUCTS.length, events_received: 1 });
};

test("the catalog payload carries every product with absolute links", () => {
  const p = catalogPayload("https://lunaglow.lk/");
  assert.equal(p.brand_id, "luna-glow");
  assert.equal(p.products.length, PRODUCTS.length);
  const serum = p.products.find((x) => x.sku === "LG-VC-30");
  assert.equal(serum.url, "https://lunaglow.lk/product?p=vitamin-c-glow-serum");
  assert.ok(serum.details.key_ingredients.length > 0);
});

test("with a key, an order is reported to the Truth API and the catalog is synced once", async () => {
  process.env.POLYSOCIAL_API_KEY = "pst_testkeytestkeytestkey";
  const order = await placeOrder({
    checkoutId: "truth" + Math.random().toString(36).slice(2, 14),
    items: [{ slug: "vitamin-c-glow-serum", qty: 1 }],
    shippingMethod: "standard",
    customer: { email: "a@b.lk", phone: "0771234567", firstName: "Ama", lastName: "Silva" },
    address: { line1: "1 Temple Rd", city: "Kandy", district: "Kandy" },
    payment: { method: "card", card: { number: "4242 4242 4242 4242", expiry: "12/30", cvc: "123" } },
    visitorId: "v_abcdefgh12",
  }, { ip: "203.0.113.1", userAgent: "test", sourceUrl: "https://evil.example/checkout", siteUrl: "https://lunaglow.lk" });
  await order.hook;
  const conv = calls.find((c) => c.url === "https://ramith.xyz/api/truth/conversions");
  assert.ok(conv, "purchase sent to the platform");
  assert.equal(conv.auth, "Bearer pst_testkeytestkeytestkey");
  assert.equal(conv.body.brand_id, "luna-glow");
  assert.equal(conv.body.data[0].custom_data.contents[0].id, "LG-VC-30");
  const cat = calls.filter((c) => c.url === "https://ramith.xyz/api/truth/catalog");
  assert.equal(cat.length, 1);
  assert.equal(cat[0].body.products[0].url.startsWith("https://lunaglow.lk/product?p="), true);
});
