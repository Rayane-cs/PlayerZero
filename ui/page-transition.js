const PAGE_TRANSITION_DURATION_MS = 480;
let navigationStarted = false;

export function navigateWithFade(url) {
  if (navigationStarted) return;

  const fadeElement = document.querySelector("#screen-fade");
  if (!fadeElement) {
    throw new Error("Page transitions require the #screen-fade element.");
  }

  navigationStarted = true;
  fadeElement.style.removeProperty("opacity");
  fadeElement.classList.add("is-covering");
  const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 1
    : PAGE_TRANSITION_DURATION_MS;
  window.setTimeout(() => window.location.assign(url), duration);
}
