const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 850px)");
const hero = document.querySelector(".hero, .home-hero");
const subpageTitle = document.querySelector("main h1");
const heroCopy = hero?.querySelector(".hero-content");
const headings = [...document.querySelectorAll([
  "main h2", ".gallery-heading", ".sponsors-heading", ".section-heading",
  ".team-role dt", ".contact-section-heading"
].join(", "))].filter((element, _, all) => !all.some((parent) => parent !== element && parent.contains(element)));
const offsets = new Map();
let frame = 0;

function applyMotion(element, offset, opacity = 1) {
  if (!element) return;
  if (offset === 0 && opacity === 1) {
    if (!offsets.has(element)) return;
    element.removeAttribute("data-chapter-motion");
    element.style.removeProperty("--chapter-y");
    element.style.removeProperty("--chapter-alpha");
    offsets.delete(element);
    return;
  }
  const position = Math.round(offset * 10) / 10;
  const alpha = Math.round(opacity * 1000) / 1000;
  const previous = offsets.get(element);
  if (previous?.position === position && previous.alpha === alpha) return;
  element.dataset.chapterMotion = "";
  element.style.setProperty("--chapter-y", `${position}px`);
  element.style.setProperty("--chapter-alpha", alpha);
  offsets.set(element, { position, alpha });
}

function updateMotion() {
  frame = 0;
  if (reducedMotion.matches) return;
  const height = innerHeight;
  const progress = Math.min(1, Math.max(0, scrollY / Math.min(height * .66, 560)));
  const title = heroCopy && !narrow.matches ? heroCopy : subpageTitle;
  const titleDistance = narrow.matches ? (heroCopy ? 30 : 52) : (hero ? 162 : 102);
  const changes = headings.map((element) => {
    const top = element.getBoundingClientRect().top - (offsets.get(element)?.position ?? 0);
    const entered = Math.max(0, Math.min(1, (height - top) / (height * .29)));
    const remaining = (1 - entered) ** 2;
    const distance = element.matches("h2") ? (narrow.matches ? 24 : 38) : (narrow.matches ? 36 : 68);
    return [element, distance * remaining, 1 - .63 * remaining];
  });

  if (heroCopy && title !== heroCopy) applyMotion(heroCopy, 0);
  if (title !== subpageTitle) applyMotion(subpageTitle, 0);
  applyMotion(title, -progress * titleDistance);
  hero?.style.setProperty("--hero-veil", 1 - progress * .24);
  hero?.style.setProperty("--ring-travel", `${progress * 102}px`);
  for (const change of changes) applyMotion(...change);
}

function scheduleMotion() {
  if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(updateMotion);
}

addEventListener("scroll", scheduleMotion, { passive: true });
addEventListener("resize", scheduleMotion, { passive: true });
addEventListener("load", scheduleMotion);
reducedMotion.addEventListener("change", () => {
  if (!reducedMotion.matches) {
    scheduleMotion();
    return;
  }
  for (const element of offsets.keys()) applyMotion(element, 0);
  hero?.style.removeProperty("--hero-veil");
  hero?.style.removeProperty("--ring-travel");
});
scheduleMotion();
