const directions = { "←": "left", "→": "right", "↗": "up-right", "↓": "down", "↑": "up" };

function styleArrow(icon, direction) {
  icon.classList.add("ui-arrow");
  icon.dataset.direction = direction;
  icon.setAttribute("aria-hidden", "true");
}

for (const link of document.querySelectorAll(
  "a.button, a.text-link, a.round-link, a.profile-back, .page-next a, .iser-footer a, .work-image-caption a, .share-whatsapp, .to-top"
)) {
  for (const node of [...link.childNodes]) {
    const glyph = node.textContent.trim();
    if (node instanceof HTMLSpanElement && Object.hasOwn(directions, glyph)) {
      styleArrow(node, directions[glyph]);
    }
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const match = node.textContent.match(/^\s*(←)|([→↗↓↑])\s*$/);
    if (!match) continue;
    const arrow = match[1] ?? match[2];
    const start = node.textContent.indexOf(arrow, match.index);
    const icon = document.createElement("span");
    icon.textContent = arrow;
    styleArrow(icon, directions[arrow]);
    const arrowNode = node.splitText(start);
    arrowNode.splitText(arrow.length);
    arrowNode.replaceWith(icon);
  }
}
