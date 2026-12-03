const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const elements = document.querySelectorAll([
    ".hero-content h1", ".hero-content .lead", ".home-hero h1", ".home-hero .hero-bottom",
    ".subhero h1", ".sponsors-hero h1", ".sponsors-hero-copy",
    "main > section h2", ".intro-grid > div", ".two-column > div",
    ".media-card", ".sponsor-card", ".sponsor-feature", ".project-photo",
    ".gallery-item[role='button']", ".team-role"
  ].join(", "));

  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.style.setProperty("--reveal-delay", `${Math.min(order++, 3) * 55}ms`);
      target.dataset.reveal = "shown";
      observer.unobserve(target);
    }
  }, { rootMargin: "0px 0px -6% 0px" });

  for (const element of elements) {
    if (element.parentElement.closest("[data-reveal]")) continue;
    // Leave content above the viewport and linked sections readable on arrival.
    const bounds = element.getBoundingClientRect();
    if (bounds.bottom <= 0 || element.closest(":target")) continue;
    element.dataset.reveal = "ready";
    observer.observe(element);
  }

  reducedMotion.addEventListener("change", (event) => {
    if (!event.matches) return;
    observer.disconnect();
    for (const element of elements) {
      delete element.dataset.reveal;
      element.style.removeProperty("--reveal-delay");
    }
  });
}
