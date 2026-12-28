const ELORA_CART_KEY = "elora-cart";

const eloraProducts = {
  cleanser: {
    id: "cleanser",
    name: "The Gentle Cleanser",
    category: "01 / CLEANSE",
    image: "elora-cleanser2.jpg",
    price: 28,
    description: "A considered beginning to your everyday skincare ritual.",
    longDescription: "A gentle first step in the Elora collection. Designed as the opening moment of a simple, considered skincare routine.",
    howTo: "Use as the cleansing step in your routine. Follow the final product directions once the formula and packaging details are confirmed.",
    index: "01 / THE EVERYDAY EDIT"
  },
  serum: {
    id: "serum",
    name: "The Daily Serum",
    category: "02 / TREAT",
    image: "eloraserum.jpg",
    price: 42,
    description: "A light, layerable daily step for a fresh-feeling routine.",
    longDescription: "A little extra care in the middle of your routine. The Daily Serum is presented as an easy-to-layer everyday essential.",
    howTo: "Make this the treatment step in your routine. Follow the final product directions once the formula and packaging details are confirmed.",
    index: "02 / THE EVERYDAY EDIT"
  },
  cream: {
    id: "cream",
    name: "The Comfort Cream",
    category: "03 / NOURISH",
    image: "elorafacecream.jpg",
    price: 36,
    description: "A comforting finish to your everyday skincare routine.",
    longDescription: "The final moment in the Elora ritual. A comforting everyday essential designed to complete a simple routine.",
    howTo: "Use as the final step in your routine. Follow the final product directions once the formula and packaging details are confirmed.",
    index: "03 / THE EVERYDAY EDIT"
  }
};

function readEloraCart() {
  try {
    const value = JSON.parse(localStorage.getItem(ELORA_CART_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveEloraCart(cart) {
  localStorage.setItem(ELORA_CART_KEY, JSON.stringify(cart));
  updateEloraBagCount();
}

function updateEloraBagCount() {
  const count = readEloraCart().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  document.querySelectorAll(".bag-count").forEach((element) => {
    element.textContent = count;
  });
}

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    menuToggle.setAttribute("aria-label", open ? "Open navigation" : "Close navigation");
    mainNav.classList.toggle("is-open", !open);
  });
  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    mainNav.classList.remove("is-open");
  }));
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const params = new URLSearchParams(window.location.search);
const product = eloraProducts[params.get("id")] || eloraProducts.serum;

document.title = product.name + " | ELORA Skin House";
document.querySelector("#breadcrumb-name").textContent = product.name.toUpperCase();
document.querySelector("#product-category").textContent = product.category;
document.querySelector("#product-name").textContent = product.name;
document.querySelector("#product-description").textContent = product.description;
document.querySelector("#product-price").textContent = "€" + product.price.toFixed(2);
document.querySelector("#product-long-description").textContent = product.longDescription;
document.querySelector("#product-how-to").textContent = product.howTo;
document.querySelector("#product-index").textContent = product.index;

const productImage = document.querySelector("#product-image");
productImage.src = product.image;
productImage.alt = product.name;

let quantity = 1;
const quantityOutput = document.querySelector("#quantity-value");
document.querySelector("#quantity-minus").addEventListener("click", () => {
  quantity = Math.max(1, quantity - 1);
  quantityOutput.textContent = quantity;
});
document.querySelector("#quantity-plus").addEventListener("click", () => {
  quantity = Math.min(99, quantity + 1);
  quantityOutput.textContent = quantity;
});

document.querySelector("#add-to-bag").addEventListener("click", () => {
  const cart = readEloraCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity = Math.min(99, (Number(existing.quantity) || 0) + quantity);
  else cart.push({
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    quantity
  });
  saveEloraCart(cart);
  const message = document.querySelector("#added-message");
  message.textContent = quantity + " × " + product.name + " added to your bag.";
  document.querySelector("#add-to-bag").innerHTML = 'Added to bag <span aria-hidden="true">✓</span>';
  window.setTimeout(() => {
    document.querySelector("#add-to-bag").innerHTML = 'Add to bag <span aria-hidden="true">↗</span>';
  }, 1600);
});

updateEloraBagCount();