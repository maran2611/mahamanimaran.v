document.documentElement.classList.add("js");

const menu = document.getElementById("menu");
const nav = document.getElementById("navlinks");

function closeMenu() {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Open navigation");
}

menu.addEventListener("click", () => {
  const isOpen = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!isOpen));
  menu.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  nav.classList.toggle("open", !isOpen);
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

document.getElementById("year").textContent = new Date().getFullYear();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const solutionModel = document.querySelector("[data-solution-model]");

if (solutionModel && finePointer.matches) {
  const resetModel = () => {
    solutionModel.style.removeProperty("--model-tilt-x");
    solutionModel.style.removeProperty("--model-tilt-y");
  };

  solutionModel.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches) {
      resetModel();
      return;
    }

    const bounds = solutionModel.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
    solutionModel.style.setProperty("--model-tilt-x", `${-y * 32}deg`);
    solutionModel.style.setProperty("--model-tilt-y", `${x * 42}deg`);
  });

  solutionModel.addEventListener("pointerleave", resetModel);
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) resetModel();
  });
}

const revealItems = [...document.querySelectorAll(".reveal")];
const groupedReveals = document.querySelectorAll(".project-grid, .timeline, .approach-grid");

groupedReveals.forEach((group) => {
  group.querySelectorAll(".reveal").forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index, 4) * 90}ms`);
  });
});

const heroItems = document.querySelectorAll(".hero .reveal");
if (reducedMotion.matches) {
  heroItems.forEach((item) => item.classList.add("visible"));
} else {
  window.setTimeout(() => {
    heroItems.forEach((item) => item.classList.add("visible"));
  }, 80);
}

const header = document.querySelector(".site-header");
const progressBar = document.getElementById("scroll-progress-bar");
let scrollUpdatePending = false;

function revealVisibleItems() {
  revealItems.forEach((item) => {
    if (!item.closest(".hero") && !item.classList.contains("visible")) {
      const bounds = item.getBoundingClientRect();
      if (bounds.top < window.innerHeight * 0.94 && bounds.bottom > 0) {
        item.classList.add("visible");
      }
    }
  });
}

function updateScrollEffects() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
  header.classList.toggle("is-scrolled", window.scrollY > 12);
  revealVisibleItems();
  scrollUpdatePending = false;
}

window.addEventListener("scroll", () => {
  if (!scrollUpdatePending) {
    scrollUpdatePending = true;
    requestAnimationFrame(updateScrollEffects);
  }
}, { passive: true });

window.addEventListener("resize", updateScrollEffects, { passive: true });
updateScrollEffects();

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
  revealItems.filter((item) => !item.closest(".hero")).forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

reducedMotion.addEventListener("change", (event) => {
  if (event.matches) revealItems.forEach((item) => item.classList.add("visible"));
});
