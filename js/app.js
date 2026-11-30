import { initRouter } from "./router.js";
import { getMood, setMood } from "./store.js";

const root = document.documentElement;
const main = document.getElementById("app");
const themeToggle = document.getElementById("themeToggle");

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("skipContent").addEventListener("click", () => {
  main.querySelector("h1")?.focus();
});

function applyTheme(mood) {
  const night = mood === "ember";
  root.dataset.mood = night ? "ember" : "violet";
  themeToggle.setAttribute("aria-pressed", String(night));
}

applyTheme(getMood());
themeToggle.addEventListener("click", () => {
  const mood = root.dataset.mood === "ember" ? "violet" : "ember";
  applyTheme(mood);
  setMood(mood);
  document.dispatchEvent(new Event("themechange"));
});

initRouter({
  mount: main,
  onRoute(path, query) {
    const section = path === "#/poem" ? (query.scope === "private" ? "#/editor" : "#/library")
      : path === "#/collection" ? "#/collections" : path;
    for (const link of document.querySelectorAll("[data-nav]")) {
      if (link.hash === path) {
        link.setAttribute("aria-current", "page");
      } else if (link.hash === section) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
  }
});
