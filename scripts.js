const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");
const navLinks = document.querySelectorAll(".nav a");
const year = document.querySelector("#currentYear");
const contactForm = document.querySelector("#contactForm");
const formStatus = document.querySelector(".form-status");
const pageViews = document.querySelectorAll(".page-view");
const internalViewLinks = document.querySelectorAll('a[href^="#"]');
const viewIds = new Set(Array.from(pageViews, (view) => view.id));

if (year) {
  year.textContent = new Date().getFullYear();
}

function closeMenu() {
  if (!menuButton || !nav) {
    return;
  }

  menuButton.classList.remove("open");
  nav.classList.remove("open");
  document.body.classList.remove("menu-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
}

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.classList.toggle("open");
    nav.classList.toggle("open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.matches("a")) {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Node) || !menuButton.classList.contains("open")) {
      return;
    }

    if (!menuButton.contains(target) && !nav.contains(target)) {
      closeMenu();
    }
  });
}

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

function getViewIdFromHash() {
  const hashId = window.location.hash.replace("#", "");
  return viewIds.has(hashId) ? hashId : "home";
}

function activateView(viewId, options = {}) {
  const targetViewId = viewIds.has(viewId) ? viewId : "home";
  const shouldUpdateHistory = options.updateHistory !== false;
  const shouldScroll = options.scroll !== false;

  pageViews.forEach((view) => {
    const isActive = view.id === targetViewId;
    view.classList.toggle("active", isActive);

    if (isActive) {
      view.querySelectorAll(".reveal").forEach((item) => item.classList.add("visible"));
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${targetViewId}`);
  });

  if (shouldUpdateHistory && window.location.hash !== `#${targetViewId}`) {
    window.history.pushState(null, "", `#${targetViewId}`);
  }

  if (shouldScroll) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }
}

internalViewLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href")?.replace("#", "");

    if (!targetId || !viewIds.has(targetId)) {
      return;
    }

    event.preventDefault();
    activateView(targetId);
    closeMenu();
  });
});

if (pageViews.length) {
  activateView(getViewIdFromHash(), { updateHistory: false, scroll: false });
  window.addEventListener("popstate", () => {
    activateView(getViewIdFromHash(), { updateHistory: false });
  });
  window.addEventListener("hashchange", () => {
    activateView(getViewIdFromHash(), { updateHistory: false });
  });
}

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      formStatus.textContent = "Please complete all fields.";
      return;
    }

    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);

    formStatus.textContent = "Opening your email app with the message prepared.";
    window.location.href = `mailto:lakshmibk.ahhk@gmail.com?subject=${subject}&body=${body}`;
  });
}
