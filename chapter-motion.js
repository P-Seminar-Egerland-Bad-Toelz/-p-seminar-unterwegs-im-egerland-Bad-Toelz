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
let visualScroll = scrollY;
let lastFrameTime;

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

function updateMotion(time) {
  frame = 0;
  if (reducedMotion.matches) return;
  const height = innerHeight;
  const scroll = Math.max(0, scrollY);
  const elapsed = lastFrameTime === undefined ? 1000 / 60 : Math.min(time - lastFrameTime, 50);
  const scrollDelta = scroll - visualScroll;
  visualScroll += scrollDelta * (1 - Math.exp(-elapsed / 48));
  if (Math.abs(scrollDelta) > height || Math.abs(scroll - visualScroll) < .35) {
    visualScroll = scroll;
  }
  const remainingScroll = scroll - visualScroll;
  lastFrameTime = time;

  const normalized = Math.min(1, visualScroll / Math.min(height * .47, 375));
  const progress = 1 - (1 - normalized) ** 1.55;
  const title = heroCopy && !narrow.matches ? heroCopy : subpageTitle;
  const titleDistance = narrow.matches ? (heroCopy ? 35 : 100) : (heroCopy ? 174 : 185);
  const titleOffset = -progress * titleDistance;
  const titleTop = title
    ? title.getBoundingClientRect().top - (offsets.get(title)?.position ?? 0)
    : 0;
  const titleOpacity = !hero && progress > 0
    ? Math.max(.22, Math.min(1, (titleTop + titleOffset + 105) / 140))
    : 1;
  const changes = headings.map((element) => {
    const top = element.getBoundingClientRect().top - (offsets.get(element)?.position ?? 0) + remainingScroll;
    const entered = Math.max(0, Math.min(1, (height - top) / (height * .29)));
    const remaining = (1 - entered) ** 2;
    const distance = element.matches("h2") ? (narrow.matches ? 24 : 38) : (narrow.matches ? 36 : 68);
    return [element, distance * remaining, 1 - .63 * remaining];
  });

  if (heroCopy && title !== heroCopy) applyMotion(heroCopy, 0);
  if (title !== subpageTitle) applyMotion(subpageTitle, 0);
  applyMotion(title, titleOffset, titleOpacity);
  hero?.style.setProperty("--hero-veil", 1 - progress * .24);
  hero?.style.setProperty("--ring-travel", `${progress * 102}px`);
  for (const change of changes) applyMotion(...change);

  if (Math.abs(remainingScroll) >= .35) {
    scheduleMotion();
  } else {
    lastFrameTime = undefined;
  }
}

function scheduleMotion() {
  if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(updateMotion);
}

addEventListener("scroll", scheduleMotion, { passive: true });
addEventListener("resize", scheduleMotion, { passive: true });
addEventListener("load", scheduleMotion);
reducedMotion.addEventListener("change", () => {
  if (!reducedMotion.matches) {
    visualScroll = scrollY;
    scheduleMotion();
    return;
  }
  for (const element of offsets.keys()) applyMotion(element, 0);
  hero?.style.removeProperty("--hero-veil");
  hero?.style.removeProperty("--ring-travel");
});
scheduleMotion();
