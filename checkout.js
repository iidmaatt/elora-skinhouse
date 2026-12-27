(() => {
  const CART_KEY = "elora-cart";
  const ORDER_KEY = "elora-demo-order";
  const money = value => "€" + Number(value || 0).toFixed(2);
  const readCart = () => {
    try {
      const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(value) ? value.filter(item => item && item.id && Number(item.quantity) > 0) : [];
    } catch { return []; }
  };
  const cart = readCart();
  const itemsHost = document.querySelector("#checkout-items");
  const form = document.querySelector("#checkout-form");
  const error = document.querySelector("#checkout-error");
  const submit = document.querySelector(".checkout-submit");
  const count = cart.reduce((sum,item) => sum + Number(item.quantity || 0),0);
  document.querySelectorAll(".bag-count").forEach(node => node.textContent = count);
  document.querySelector("#year").textContent = new Date().getFullYear();

  if (!cart.length) {
    window.location.replace("cart.html");
    return;
  }

  cart.forEach(item => {
    const row = document.createElement("article");
    row.className = "checkout-item";
    const image = document.createElement("img");
    image.src = item.image || "";
    image.alt = item.name || "Elora product";
    const info = document.createElement("div");
    const name = document.createElement("h3");
    name.className = "checkout-item-name";
    name.textContent = item.name || "Elora product";
    const meta = document.createElement("p");
    meta.className = "checkout-item-meta";
    meta.textContent = "Quantity: " + Number(item.quantity);
    info.append(name,meta);
    const price = document.createElement("strong");
    price.className = "checkout-item-price";
    price.textContent = money(Number(item.price) * Number(item.quantity));
    row.append(image,info,price);
    itemsHost.append(row);
  });

  const subtotal = cart.reduce((sum,item) => sum + Number(item.price || 0) * Number(item.quantity || 0),0);
  document.querySelector("#checkout-subtotal").textContent = money(subtotal);
  document.querySelector("#checkout-total").textContent = money(subtotal);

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

  const clearFieldError = field => {
    field.removeAttribute("aria-invalid");
    const label = field.closest("label");
    if (!label) return;
    label.classList.remove("has-error");
    const message = label.querySelector(".field-error");
    if (message) message.remove();
  };

  const showFieldError = (field,message) => {
    const label = field.closest("label");
    if (!label) return;
    field.setAttribute("aria-invalid","true");
    label.classList.add("has-error");
    let note = label.querySelector(".field-error");
    if (!note) {
      note = document.createElement("span");
      note.className = "field-error";
      label.append(note);
    }
    note.textContent = message;
  };

  form.querySelectorAll("input[required], select[required]").forEach(field => {
    field.addEventListener("input",() => {
      if (field.checkValidity()) clearFieldError(field);
    });
    field.addEventListener("change",() => {
      if (field.checkValidity()) clearFieldError(field);
    });
  });

  form.addEventListener("submit",event => {
    event.preventDefault();
    error.hidden = true;
    const requiredFields = [...form.querySelectorAll("input[required], select[required]")];
    let firstInvalid = null;
    requiredFields.forEach(field => {
      if (!field.checkValidity()) {
        const message = field.validity.typeMismatch && field.type === "email"
          ? "Please enter a valid email address."
          : "Please complete this field.";
        showFieldError(field,message);
        if (!firstInvalid) firstInvalid = field;
      } else {
        clearFieldError(field);
      }
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    const latestCart = readCart();
    if (!latestCart.length) {
      window.location.href = "cart.html";
      return;
    }
    const latestSubtotal = latestCart.reduce((sum,item) => sum + Number(item.price || 0) * Number(item.quantity || 0),0);
    const orderNumber = "EL-" + Date.now().toString().slice(-8);
    const demoOrder = {
      reference: orderNumber,
      createdAt: new Date().toISOString(),
      items: latestCart.map(item => ({
        id: String(item.id),
        name: String(item.name || "Elora product"),
        image: String(item.image || ""),
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 0)
      })),
      subtotal: latestSubtotal
    };
    try {
      localStorage.setItem(ORDER_KEY,JSON.stringify(demoOrder));
      localStorage.removeItem(CART_KEY);
      window.location.href = "confirmation.html";
    } catch {
      error.textContent = "We couldn't complete this demo on this browser. Please check your browser storage settings and try again.";
      error.hidden = false;
    }
  });
})();