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
    payment: { method: "card" },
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

test("the order goes to the Ads Manager with only the email and phone of the buyer", async () => {
  const store = calls.filter((c) => c.url === "https://ramith.xyz/api/truth/store");
  assert.ok(store.length >= 2, "the new order, then everything so far");
  assert.equal(store[0].auth, "Bearer pst_testkeytestkeytestkey");
  const sent = store[0].body.orders[0];
  assert.equal(sent.items[0].sku, "LG-VC-30");
  assert.equal(sent.email, "a@b.lk");
  assert.ok(sent.phone, "the phone number is sent");
  for (const k of ["shippingAddress", "accessKey", "visitorId", "clickId", "paymentReference", "customerId"]) assert.ok(!(k in sent), `${k} stays on the site`);
  assert.ok(!JSON.stringify(store).includes("Temple"), "no address reaches the platform");
  const conv = calls.find((c) => c.url.endsWith("/api/truth/conversions"));
  assert.deepEqual(Object.keys(JSON.parse(JSON.stringify(conv.body.data[0].user_data))).sort(), ["em", "external_id", "ph"]);
});

test("a newsletter signup goes to the Ads Manager too", async () => {
  const { syncSubscriber } = await import("../lib/store-sync.js");
  calls.length = 0;
  await syncSubscriber("new@b.lk", "footer");
  assert.equal(calls[0].url, "https://ramith.xyz/api/truth/store");
  assert.deepEqual(calls[0].body.subscribers.map((s) => s.email), ["new@b.lk"]);
});
