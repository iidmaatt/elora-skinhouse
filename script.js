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

const revealTargets = document.querySelectorAll(
  ".intro, .image-interlude, .section-heading, .product-card, .philosophy-image, .philosophy-copy, .ritual-heading, .ritual-step, .closing-note"
);

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("reveal-ready");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach((element) => {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
}


const progressBar = document.querySelector(".scroll-progress span");
let progressTicking = false;

function updateScrollProgress() {
  if (!progressBar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar.style.transform = `scaleX(${progress})`;
  progressTicking = false;
}

window.addEventListener("scroll", () => {
  if (!progressTicking) {
    window.requestAnimationFrame(updateScrollProgress);
    progressTicking = true;
  }
}, { passive: true });
updateScrollProgress();

const heroArt = document.querySelector(".hero-art");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (heroArt && finePointer && !reducedMotion) {
  heroArt.addEventListener("pointermove", (event) => {
    const bounds = heroArt.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    heroArt.style.setProperty("--pointer-x", `${x}%`);
    heroArt.style.setProperty("--pointer-y", `${y}%`);
  });

  heroArt.addEventListener("pointerleave", () => {
    heroArt.style.setProperty("--pointer-x", "50%");
    heroArt.style.setProperty("--pointer-y", "50%");
  });
}

const interludeImage = document.querySelector(".image-interlude img");
let parallaxTicking = false;

function updateImageParallax() {
  if (!interludeImage || reducedMotion) return;
  const section = interludeImage.closest(".image-interlude");
  const bounds = section.getBoundingClientRect();
  const travel = window.innerHeight + bounds.height;
  const progress = (window.innerHeight - bounds.top) / travel;
  const offset = (progress - 0.5) * 46;
  interludeImage.style.transform = `translateY(${offset}px) scale(1.04)`;
  parallaxTicking = false;
}

if (interludeImage && !reducedMotion) {
  window.addEventListener("scroll", () => {
    if (!parallaxTicking) {
      window.requestAnimationFrame(updateImageParallax);
      parallaxTicking = true;
    }
  }, { passive: true });
  updateImageParallax();
}


// Product formula panels
document.querySelectorAll(".product-details-toggle").forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const panel = document.getElementById(toggle.getAttribute("aria-controls"));
    if (!panel) return;
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    panel.hidden = isOpen;
    toggle.querySelector("span").textContent = isOpen ? "Discover the formula" : "Close details";
    toggle.closest(".product-card")?.classList.toggle("is-open", !isOpen);
  });
});

const ritualSteps = document.querySelectorAll(".ritual-step");


// Scroll-led ritual: the pinned image changes with the active step.
const ritualVisuals = document.querySelectorAll(".ritual-image");
const ritualCaptionIndex = document.querySelector(".ritual-visual-index");
const ritualCaptionName = document.querySelector(".ritual-visual-name");
const ritualNames = { reset: "THE RESET", treat: "THE TREAT", nourish: "THE NOURISH" };
const ritualNumbers = { reset: "01 / 03", treat: "02 / 03", nourish: "03 / 03" };

function activateRitualStep(step) {
  const name = step.dataset.ritualStep;
  if (!name) return;
  document.querySelectorAll(".ritual-step").forEach((item) => {
    item.classList.toggle("is-active", item === step);
  });
  ritualVisuals.forEach((visual) => {
    visual.classList.toggle("is-active", visual.dataset.ritualVisual === name);
  });
  if (ritualCaptionIndex) ritualCaptionIndex.textContent = ritualNumbers[name];
  if (ritualCaptionName) ritualCaptionName.textContent = ritualNames[name];
}

if ("IntersectionObserver" in window && ritualSteps.length && !reducedMotion) {
  const ritualObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) activateRitualStep(entry.target);
    });
  }, { rootMargin: "-42% 0px -42% 0px", threshold: 0 });
  ritualSteps.forEach((step) => ritualObserver.observe(step));
} else if (ritualSteps.length) {
  activateRitualStep(ritualSteps[0]);
}
