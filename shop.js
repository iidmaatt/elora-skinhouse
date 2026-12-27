const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    mainNav.classList.toggle("is-open", !isOpen);
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      mainNav.classList.remove("is-open");
    });
  });
}

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const BAG_KEY = "elora-cart";

function readBag() {
  try {
    const bag = JSON.parse(localStorage.getItem(BAG_KEY) || "[]");
    return Array.isArray(bag) ? bag : [];
  } catch {
    return [];
  }
}

function updateBagCount() {
  const count = readBag().reduce((total, item) => total + (Number(item.quantity) || 0), 0);
  document.querySelectorAll(".bag-count").forEach((element) => {
    element.textContent = count;
  });
}

updateBagCount();