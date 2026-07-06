// Banner images (assets/banner-image.png, assets/banner-image-mobile.png)
// and card metadata (assets/meta.json) are written by the pipeline's
// workflow at build/deploy time - see .github/workflows/pr-preview.yml.
// This script just wires that build-time data into the page.

document.addEventListener("DOMContentLoaded", async () => {
  document.documentElement.style.setProperty("--hero-image", "url('assets/banner-image.png')");
  document.documentElement.style.setProperty("--hero-image-mobile", "url('assets/banner-image-mobile.png')");

  const descriptionEl = document.getElementById("hero-description");
  const yearEl = document.getElementById("year");
  const baseTitle = document.title;

  try {
    const response = await fetch("assets/meta.json", { cache: "no-store" });
    if (!response.ok) throw new Error("meta.json not found");
    const meta = await response.json();

    if (meta.ticket) {
      document.title = `${meta.ticket} | ${baseTitle}`;
    }
    if (descriptionEl) {
      descriptionEl.textContent = meta.description || "";
    }
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  } catch (err) {
    // No meta.json present (e.g. viewing locally without a pipeline run) -
    // fail silently, page still renders fine without it.
    console.warn("Could not load card metadata:", err);
  }
});
