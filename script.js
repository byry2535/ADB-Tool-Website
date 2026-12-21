const THEME_KEY = "adb_tool_site_theme";
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const systemLight = window.matchMedia("(prefers-color-scheme: light)");

function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
  themeToggle.setAttribute("aria-label", label);
  themeToggle.title = label;
}

applyTheme(savedTheme() || (systemLight.matches ? "light" : "dark"));

themeToggle.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch {}
});

const onSystemChange = (e) => {
  if (!savedTheme()) applyTheme(e.matches ? "light" : "dark");
};
if (systemLight.addEventListener) systemLight.addEventListener("change", onSystemChange);
else systemLight.addListener(onSystemChange);

const tabs = Array.from(document.querySelectorAll(".tab"));
const previewImg = document.getElementById("preview-image");
let current = 0;
let timer;

tabs.forEach((tab) => { new Image().src = tab.dataset.img; });

function showPreview(index) {
  if (index === current) return;
  previewImg.style.setProperty("--dir", index > current ? 1 : -1);
  current = index;
  tabs.forEach((t, i) => {
    t.classList.toggle("active", i === index);
    t.setAttribute("aria-selected", String(i === index));
  });

  clearTimeout(timer);
  previewImg.classList.add("out");
  timer = setTimeout(() => {
    previewImg.src = tabs[index].dataset.img;
    previewImg.alt = tabs[index].dataset.alt;
    previewImg.classList.remove("out");
    previewImg.classList.add("in");
    void previewImg.offsetWidth;
    previewImg.classList.remove("in");
  }, 180);
}

tabs.forEach((tab, i) => tab.addEventListener("click", () => showPreview(i)));

const zoom = document.getElementById("zoom");
let startX = null;
let swiped = false;
zoom.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; swiped = false; }, { passive: true });
zoom.addEventListener("touchend", (e) => {
  const moved = e.changedTouches[0].clientX - startX;
  if (Math.abs(moved) < 50) return;
  swiped = true;
  showPreview((current + (moved < 0 ? 1 : -1) + tabs.length) % tabs.length);
});

tabs.forEach((tab, i) => {
  tab.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
});

const lightbox = document.getElementById("lightbox");
zoom.addEventListener("click", () => {
  if (swiped || !lightbox.showModal) return;
  const big = lightbox.querySelector("img");
  big.src = tabs[current].dataset.img;
  big.alt = tabs[current].dataset.alt;
  lightbox.showModal();
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("shown");
      observer.unobserve(entry.target);
    });
  });
  document.querySelectorAll(".features .card, .previews").forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}