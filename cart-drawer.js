(() => {
  const KEY = "elora-cart";
  const readCart = () => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(value) ? value.filter(item => item && item.id && Number(item.quantity) > 0) : [];
    } catch { return []; }
  };
  const saveCart = cart => {
    localStorage.setItem(KEY, JSON.stringify(cart));
    updateCounts();
    renderItems();
    document.dispatchEvent(new CustomEvent("elora:cart-updated"));
  };
  const money = value => "€" + Number(value || 0).toFixed(2);
  const overlay = document.createElement("div");
  overlay.className = "bag-overlay";
  overlay.setAttribute("aria-hidden", "true");
  const drawer = document.createElement("aside");
  drawer.className = "bag-drawer";
  drawer.setAttribute("aria-label", "Shopping bag");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-hidden", "true");
  drawer.inert = true;
  drawer.innerHTML = `
    <div class="bag-drawer-head">
      <div><p class="bag-drawer-kicker">YOUR ELORA SELECTION</p><h2 class="bag-drawer-title">Your bag<span>.</span></h2></div>
      <button class="bag-drawer-close" type="button" aria-label="Close bag">×</button>
    </div>
    <div class="bag-drawer-items"></div>
    <div class="bag-drawer-footer">
      <div class="bag-drawer-subtotal"><span>Subtotal</span><strong class="bag-drawer-total">€0.00</strong></div>
      <p class="bag-drawer-note">Shipping and any applicable taxes are calculated at checkout. This is a demonstration store.</p>
      <div class="bag-drawer-actions"><a class="bag-drawer-checkout" href="cart.html">VIEW YOUR BAG <span> ↗</span></a><a class="bag-drawer-view" href="shop.html">CONTINUE SHOPPING</a></div>
    </div>`;
  document.body.append(overlay, drawer);
  const itemHost = drawer.querySelector(".bag-drawer-items");
  const countNodes = () => document.querySelectorAll(".bag-count");
  function updateCounts() {
    const count = readCart().reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    countNodes().forEach(node => node.textContent = count);
  }
  function renderItems() {
    const cart = readCart();
    itemHost.replaceChildren();
    if (!cart.length) {
      const empty = document.createElement("p");
      empty.className = "bag-drawer-empty";
      empty.textContent = "Your bag is waiting for something thoughtful. Explore the collection to find your everyday essentials.";
      itemHost.append(empty);
    }
    cart.forEach(item => {
      const row = document.createElement("article");
      row.className = "bag-drawer-item";
      const img = document.createElement("img");
      img.src = item.image || "";
      img.alt = item.name || "Elora product";
      const info = document.createElement("div");
      const name = document.createElement("h3");
      name.textContent = item.name || "Elora product";
      const price = document.createElement("p");
      price.className = "bag-drawer-item-price";
      price.textContent = money(item.price);
      const controls = document.createElement("div");
      controls.className = "bag-drawer-item-controls";
      const qty = document.createElement("div");
      qty.className = "bag-drawer-qty";
      const minus = document.createElement("button");
      minus.type = "button"; minus.textContent = "−"; minus.setAttribute("aria-label", "Decrease quantity");
      const amount = document.createElement("span"); amount.textContent = item.quantity;
      const plus = document.createElement("button");
      plus.type = "button"; plus.textContent = "+"; plus.setAttribute("aria-label", "Increase quantity");
      minus.addEventListener("click", () => changeQuantity(item.id, -1));
      plus.addEventListener("click", () => changeQuantity(item.id, 1));
      qty.append(minus, amount, plus);
      const remove = document.createElement("button");
      remove.type = "button"; remove.className = "bag-drawer-remove"; remove.textContent = "Remove";
      remove.addEventListener("click", () => saveCart(readCart().filter(entry => entry.id !== item.id)));
      controls.append(qty, remove);
      info.append(name, price, controls);
      const lineTotal = document.createElement("strong");
      lineTotal.className = "bag-drawer-line-total";
      lineTotal.textContent = money(Number(item.price) * Number(item.quantity));
      row.append(img, info, lineTotal);
      itemHost.append(row);
    });
    const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
    drawer.querySelector(".bag-drawer-total").textContent = money(total);
  }
  function changeQuantity(id, amount) {
    const cart = readCart();
    const item = cart.find(entry => entry.id === id);
    if (!item) return;
    item.quantity = Math.max(1, Math.min(99, Number(item.quantity) + amount));
    saveCart(cart);
  }
  let lastFocusedElement = null;
  function openDrawer() {
    renderItems(); updateCounts();
    lastFocusedElement = document.activeElement;
    overlay.classList.add("is-open"); drawer.classList.add("is-open");
    document.body.classList.add("bag-is-open");
    overlay.setAttribute("aria-hidden", "false");
    drawer.setAttribute("aria-hidden", "false");
    drawer.inert = false;
    drawer.querySelector(".bag-drawer-close").focus();
  }
  function closeDrawer() {
    if (!drawer.classList.contains("is-open")) return;
    overlay.classList.remove("is-open"); drawer.classList.remove("is-open");
    document.body.classList.remove("bag-is-open");
    overlay.setAttribute("aria-hidden", "true");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }
  document.addEventListener("click", event => {
    const bagLink = event.target.closest(".bag-link");
    if (bagLink) { event.preventDefault(); openDrawer(); return; }
    if (event.target.closest(".add-to-bag")) { window.setTimeout(openDrawer, 80); }
  });
  drawer.querySelector(".bag-drawer-close").addEventListener("click", closeDrawer);
  overlay.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", event => {
    if (!drawer.classList.contains("is-open")) return;
    if (event.key === "Escape") {
      closeDrawer();
      return;
    }
    if (event.key === "Tab") {
      const focusable = [...drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  document.addEventListener("elora:cart-updated", updateCounts);
  updateCounts();
})();