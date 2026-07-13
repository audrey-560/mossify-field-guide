/* Shared catalog helpers — reads window.MOSSIFY_PRODUCTS (js/data.js) */
const Catalog = (() => {
  const all = window.MOSSIFY_PRODUCTS || [];
  const byHandle = Object.fromEntries(all.map(p => [p.handle, p]));

  const CATEGORY_LABELS = {
    poles: "Moss poles", moss: "Premium moss", "live-moss": "Live moss",
    trellises: "Trellises", soil: "Soil & biotics", accessories: "Care tools",
    bundles: "Bundles", apparel: "Apparel",
  };

  const money = n => "$" + n.toFixed(2);
  const asset = src => (document.body.dataset.base || "") + src;

  const priceLabel = p => p.price_min === p.price_max
    ? money(p.price_min)
    : money(p.price_min) + " – " + money(p.price_max);

  const stars = r => {
    const full = Math.round(r);
    return "★".repeat(full) + "☆".repeat(5 - full);
  };

  function cardHTML(p) {
    const sale = p.variants.some(v => v.compare_at && v.compare_at > v.price);
    const rating = p.rating
      ? `<div class="stars" aria-label="${p.rating} out of 5 stars">${stars(p.rating)}<span class="rc">${p.review_count} reviews</span></div>`
      : "";
    return `
    <article class="product-card" data-handle="${p.handle}">
      ${sale ? '<span class="badge-sale">Save</span>' : ""}
      <div class="card-img"><img src="${asset(p.img_card)}" alt="${p.title}" loading="lazy" width="800" height="800"></div>
      <div class="card-body">
        <span class="card-cat">${CATEGORY_LABELS[p.category] || p.category}</span>
        <h3><a href="${document.body.dataset.base || ""}product.html?p=${encodeURIComponent(p.handle)}">${p.title}</a></h3>
        ${rating}
        <div class="card-foot">
          <span class="price">${priceLabel(p)}</span>
          <button class="card-add" data-add="${p.handle}" aria-label="Add ${p.title} to cart">Add</button>
        </div>
      </div>
    </article>`;
  }

  function bindQuickAdd(scope = document) {
    scope.querySelectorAll("[data-add]").forEach(btn => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const p = byHandle[btn.dataset.add];
        if (!p) return;
        const v = p.variants.find(x => x.available) || p.variants[0];
        Cart.add({
          handle: p.handle, title: p.title, variant: p.variants.length > 1 ? v.title : "",
          price: v.price, img: p.img_card,
        });
      });
    });
  }

  return { all, byHandle, money, asset, priceLabel, stars, cardHTML, bindQuickAdd, CATEGORY_LABELS };
})();
