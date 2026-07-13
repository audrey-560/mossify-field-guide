/* Cart drawer — localStorage, free-shipping ($99) + free-gift ($150) progress */
const Cart = (() => {
  const KEY = "field_guide_cart";
  const FREE_SHIP = 99, FREE_GIFT = 150;
  let items = [];
  try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { items = []; }

  const $ = s => document.querySelector(s);
  const save = () => localStorage.setItem(KEY, JSON.stringify(items));
  const total = () => items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = () => items.reduce((s, i) => s + i.qty, 0);

  const UPSELLS = ["mistr", "premium-sphagnum-moss-mix", "greening-pins-moss-pole-pins-hold-up-your-plants-up"];

  function add(item, qty = 1) {
    const key = item.handle + "::" + (item.variant || "");
    const found = items.find(i => i.handle + "::" + (i.variant || "") === key);
    if (found) found.qty += qty; else items.push({ ...item, qty });
    save(); render(); open();
    toast(`${item.title} added`);
  }

  function setQty(idx, q) {
    if (q <= 0) items.splice(idx, 1); else items[idx].qty = q;
    save(); render();
  }

  function progressHTML(t) {
    const pct = Math.min(t / FREE_GIFT * 100, 100);
    let label;
    if (t >= FREE_GIFT) label = "<b>Free shipping + free gift unlocked</b> — nicely done.";
    else if (t >= FREE_SHIP) label = `<b>Free shipping unlocked.</b> ${Catalog.money(FREE_GIFT - t)} to a free gift.`;
    else label = `<b>${Catalog.money(FREE_SHIP - t)}</b> away from free shipping.`;
    return `
      <div class="cp-label">${label}</div>
      <div class="cp-track"><div class="cp-fill" style="width:${pct}%"></div></div>
      <div class="cp-ticks"><span>$0</span><span>$${FREE_SHIP} free ship</span><span>$${FREE_GIFT} gift</span></div>`;
  }

  function upsellHTML() {
    const inCart = new Set(items.map(i => i.handle));
    const pick = UPSELLS.map(h => Catalog.byHandle[h]).find(p => p && !inCart.has(p.handle));
    if (!pick || !items.length) return "";
    const v = pick.variants.find(x => x.available) || pick.variants[0];
    return `
      <div class="cart-upsell">
        <img src="${Catalog.asset(pick.img_card)}" alt="" width="48" height="48">
        <div class="cu-info"><b>${pick.title}</b><span>Pairs well with your kit · ${Catalog.money(v.price)}</span></div>
        <button class="add-mini" data-add="${pick.handle}">Add</button>
      </div>`;
  }

  function render() {
    const box = $("#cartItems"), prog = $("#cartProgress"),
          tot = $("#cartTotal"), cnt = $("#cartCount"), up = $("#cartUpsell");
    if (!box) return;
    cnt.textContent = count();
    prog.innerHTML = progressHTML(total());
    up.innerHTML = upsellHTML();
    Catalog.bindQuickAdd(up);
    tot.textContent = Catalog.money(total());
    if (!items.length) {
      box.innerHTML = `<div class="cart-empty"><p>Your satchel is empty.<br>Begin with a problem, then identify the specimen.</p><a class="btn btn-amber" href="${document.body.dataset.base || ""}shop.html">Open the index</a></div>`;
      return;
    }
    box.innerHTML = items.map((i, idx) => `
      <div class="cart-item">
        <img src="${Catalog.asset(i.img)}" alt="" width="62" height="62">
        <div class="ci-info">
          <strong>${i.title}</strong>
          ${i.variant ? `<span class="ci-var">${i.variant}</span><br>` : ""}
          <span class="ci-price">${Catalog.money(i.price)}</span><br>
          <button class="ci-remove" data-rm="${idx}">Remove</button>
        </div>
        <div class="qty">
          <button data-dq="${idx}" aria-label="Decrease quantity">−</button>
          <span>${i.qty}</span>
          <button data-iq="${idx}" aria-label="Increase quantity">+</button>
        </div>
      </div>`).join("");
    box.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => setQty(+b.dataset.rm, 0));
    box.querySelectorAll("[data-dq]").forEach(b => b.onclick = () => setQty(+b.dataset.dq, items[+b.dataset.dq].qty - 1));
    box.querySelectorAll("[data-iq]").forEach(b => b.onclick = () => setQty(+b.dataset.iq, items[+b.dataset.iq].qty + 1));
  }

  let returnFocus;
  function open() { returnFocus = document.activeElement; $("#cartDrawer").classList.add("open"); $("#cartDrawer").setAttribute("aria-hidden", "false"); $("#cartOverlay").classList.add("open"); document.body.style.overflow = "hidden"; $("#cartClose")?.focus(); }
  function close() { $("#cartDrawer").classList.remove("open"); $("#cartDrawer").setAttribute("aria-hidden", "true"); $("#cartOverlay").classList.remove("open"); document.body.style.overflow = ""; returnFocus?.focus(); }

  let toastTimer;
  function toast(msg) {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function init() {
    render();
    $("#cartOpen")?.addEventListener("click", open);
    $("#cartClose")?.addEventListener("click", close);
    $("#cartOverlay")?.addEventListener("click", close);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && $("#cartDrawer")?.classList.contains("open")) {
        const focusable = [...$("#cartDrawer").querySelectorAll('button, a[href], input, select, [tabindex]:not([tabindex="-1"])')];
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  return { add, open, close, render, toast, total, count, init };
})();
