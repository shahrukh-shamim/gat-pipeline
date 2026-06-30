// Placeholder config for background swap logic.
// Replace `resolveTheme()` with real logic (time of day, route, user pref, etc.)
// and fill in the asset paths below.
const THEMES = {
  default: {
    hero: "url('assets/banner-image.png')",
    heroMobile: "url('assets/banner-image-mobile.png')",
    background: "none",
    backgroundColor: "#f5f5f5",
  },
  // example: alt: { hero: "url('assets/hero-alt.jpg')", background: "url('assets/bg-alt.jpg')", backgroundColor: "#0a0a0a" },
};

function resolveTheme() {
  // TODO: decide which theme key to use
  return "default";
}

function applyTheme(themeKey) {
  const theme = THEMES[themeKey] || THEMES.default;
  document.documentElement.style.setProperty("--bg-image", theme.background);
  document.documentElement.style.setProperty("--bg-color", theme.backgroundColor);
  document.documentElement.style.setProperty("--hero-image", theme.hero || "none");
  document.documentElement.style.setProperty("--hero-image-mobile", theme.heroMobile || "none");
}

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(resolveTheme());
});
