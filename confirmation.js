(() => {
  const ORDER_KEY = "elora-demo-order";
  const money = value => "€" + Number(value || 0).toFixed(2);
  let order = null;
  try { order = JSON.parse(localStorage.getItem(ORDER_KEY) || "null"); } catch {}
  if (!order || !Array.isArray(order.items) || !order.items.length) {
    window.location.replace("shop.html");
    return;
  }

  document.querySelector("#confirmation-reference").textContent = order.reference || "EL-DEMO";
  document.querySelector("#confirmation-total").textContent = money(order.subtotal);
  document.querySelector("#confirmation-date").textContent = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"})
    : "";
  document.querySelector("#year").textContent = new Date().getFullYear();
  const host = document.querySelector("#confirmation-items");

  order.items.forEach(item => {
    const row = document.createElement("article");
    row.className = "confirmation-item";
    const image = document.createElement("img");
    image.src = item.image || "";
    image.alt = item.name || "Elora product";
    const info = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = item.name || "Elora product";
    const quantity = document.createElement("p");
    quantity.textContent = "Quantity: " + Number(item.quantity || 0);
    info.append(name,quantity);
    const price = document.createElement("strong");
    price.textContent = money(Number(item.price || 0) * Number(item.quantity || 0));
    row.append(image,info,price);
    host.append(row);
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click",() => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded",String(!open));
      menuToggle.setAttribute("aria-label",open ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open",!open);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click",() => {
      menuToggle.setAttribute("aria-expanded","false");
      menuToggle.setAttribute("aria-label","Open navigation");
      nav.classList.remove("is-open");
    }));
  }
})();