// Prices a cart on the server: item lines, promo code, delivery and the total.
import { getProduct, CURRENCY } from "./catalog.js";

export const MAX_QTY = 10;
export const FREE_SHIPPING_FROM = 8000;

export const SHIPPING = {
  standard: { id: "standard", label: "Island-wide delivery, 2–4 working days", price: 450 },
  express: { id: "express", label: "Colombo & suburbs, next working day", price: 950 },
};

// Imaginary launch codes. `min` is the subtotal the code needs.
export const PROMOS = {
  GLOW10: { code: "GLOW10", label: "10% off your order", type: "percent", value: 10, min: 0 },
  WELCOME500: { code: "WELCOME500", label: "LKR 500 off orders over LKR 5,000", type: "fixed", value: 500, min: 5000 },
};

export class QuoteError extends Error {
  constructor(message, field) {
    super(message);
    this.field = field;
  }
}

export function quote({ items, promoCode, shippingMethod } = {}) {
  if (!Array.isArray(items) || items.length === 0) throw new QuoteError("Your bag is empty.", "items");
  if (items.length > 20) throw new QuoteError("Too many different items.", "items");

  const merged = new Map();
  for (const it of items) {
    const product = getProduct(it?.slug);
    if (!product) throw new QuoteError("One of the items is no longer available.", "items");
    const qty = Math.floor(Number(it.qty));
    if (!Number.isFinite(qty) || qty < 1) throw new QuoteError("Quantities must be at least 1.", "items");
    merged.set(product.slug, Math.min(MAX_QTY, (merged.get(product.slug) || 0) + qty));
  }

  const lines = [...merged].map(([slug, qty]) => {
    const p = getProduct(slug);
    return { slug, sku: p.sku, name: p.name, size: p.size, unitPrice: p.price, qty, lineTotal: p.price * qty, image: p.image };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);

  let promo = null;
  let discount = 0;
  let promoError = null;
  const code = String(promoCode || "").trim().toUpperCase();
  if (code) {
    const p = PROMOS[code];
    if (!p) promoError = "That code isn't valid.";
    else if (subtotal < p.min) promoError = `This code needs a subtotal of LKR ${p.min.toLocaleString("en-US")}.`;
    else {
      promo = { code: p.code, label: p.label };
      discount = p.type === "percent" ? Math.round((subtotal * p.value) / 100) : p.value;
      discount = Math.min(discount, subtotal);
    }
  }

  const method = SHIPPING[shippingMethod] || SHIPPING.standard;
  const afterDiscount = subtotal - discount;
  const shipping = method.id === "standard" && afterDiscount >= FREE_SHIPPING_FROM ? 0 : method.price;

  return {
    currency: CURRENCY,
    lines,
    itemCount: lines.reduce((s, l) => s + l.qty, 0),
    subtotal,
    promo,
    promoError,
    discount,
    shippingMethod: method.id,
    shippingLabel: method.label,
    shipping,
    total: afterDiscount + shipping,
    freeShippingFrom: FREE_SHIPPING_FROM,
  };
}
