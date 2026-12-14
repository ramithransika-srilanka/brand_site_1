import { getProducts, productCard, addToBag, qtyControl, lkr, esc, $ } from "./app.js";
import { track, mountTruth } from "./polysocial.js";

const slug = new URLSearchParams(location.search).get("p");
const products = await getProducts();
const p = products.find((x) => x.slug === slug);

if (!p) {
  document.title = "Not found · Luna Glow";
  $("[data-pdp]").innerHTML = `<div class="empty" style="padding:120px 0"><h1>We couldn't find that product.</h1><a class="btn" href="/shop">Back to the shop</a></div>`;
} else {
  document.title = `${p.name} · Luna Glow`;
  document.querySelector('meta[name="description"]').content = p.tagline;
  $("[data-crumb]").textContent = p.name;
  $("[data-pdp]").innerHTML = `
    <div class="pdp">
      <div class="pdp__img"><img src="${p.images.large}" alt="${esc(p.name)}" width="1200" height="1200"></div>
      <div class="pdp__info">
        <p class="eyebrow">${esc(p.category)}</p>
        <h1>${esc(p.name)}</h1>
        <p class="pdp__size">${esc(p.size)}</p>
        <div class="pdp__price">${lkr(p.price)}${p.compareAt ? ` <s>${lkr(p.compareAt)}</s> <span class="save">Save ${lkr(p.compareAt - p.price)}</span>` : ""}</div>
        <p class="pdp__tagline">${esc(p.tagline)}</p>
        <div class="qty-row"><span class="qty-row__label">Quantity</span>${qtyControl(1, "data-pdp-qty")}</div>
        <!-- Polysocial Truth API: "Check the truth" and the private trust chat, before checkout (assets/js/polysocial.js). -->
        <div class="truth-slot" data-truth-sku="${esc(p.sku)}"></div>
        <button class="btn btn--block buy-btn" data-pdp-add>Add to bag · ${lkr(p.price)}</button>
        <p class="delivery-note">Delivered in 2–4 working days island-wide, next day in Colombo. Cash on delivery available.</p>
        <ul class="perks">${p.benefits.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <div class="accordion">
          <details open><summary>Details</summary><div class="acc-body"><p>${esc(p.description)}</p></div></details>
          <details><summary>${p.category === "Sets" ? "What's inside" : "Key ingredients"}</summary><div class="acc-body"><dl class="ingredients">${p.ingredients.map(([n, d]) => `<div><dt>${esc(n)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl></div></details>
          <details><summary>How to use</summary><div class="acc-body"><p>${esc(p.howTo)}</p></div></details>
          <details><summary>Delivery &amp; returns</summary><div class="acc-body"><p>Standard delivery is LKR 450, free on orders over LKR 8,000. Unopened products can be returned within 14 days. <a class="link" href="/help#returns">More</a></p></div></details>
        </div>
      </div>
    </div>`;

  const qtyEl = $("[data-pdp-qty]");
  const input = qtyEl.querySelector("input");
  const btn = $("[data-pdp-add]");
  const sync = () => {
    input.value = Math.max(1, Math.min(10, Number(input.value) || 1));
    btn.textContent = `Add to bag · ${lkr(p.price * Number(input.value))}`;
  };
  qtyEl.addEventListener("click", (e) => {
    const s = e.target.closest("[data-step]");
    if (s) { input.value = Number(input.value) + Number(s.dataset.step); sync(); }
  });
  input.addEventListener("change", sync);
  btn.addEventListener("click", () => addToBag(p.slug, Number(input.value)));

  const related = products.filter((x) => x.slug !== p.slug).sort((a, b) => (a.category === "Sets") - (b.category === "Sets")).slice(0, 3);
  $("[data-related-grid]").innerHTML = related.map((r) => productCard(r)).join("");
  $("[data-related]").hidden = false;

  track("ViewContent", { content_ids: [p.sku], value: p.price });
  mountTruth({ name: p.name, price: p.price, currency: "LKR", category: p.category });
}
