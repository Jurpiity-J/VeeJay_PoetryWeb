import Home from "./pages/home.js";
import Library from "./pages/library.js";
import Poem from "./pages/poem.js";
import Editor from "./pages/editor.js";
import Collections from "./pages/collections.js";
import Collection from "./pages/collection.js";
import { el, emptyState } from "./ui.js";

const routes = new Map([
  ["#/", Home],
  ["#/library", Library],
  ["#/poem", Poem],
  ["#/editor", Editor],
  ["#/collections", Collections],
  ["#/collection", Collection]
]);

export function initRouter({ mount, onRoute }) {
  let previousRoute;

  function render(event) {
    previousRoute?.abort();
    previousRoute = new AbortController();
    const hash = location.hash || "#/";
    const queryStart = hash.indexOf("?");
    const path = queryStart === -1 ? hash : hash.slice(0, queryStart);
    const query = Object.fromEntries(new URLSearchParams(queryStart === -1 ? "" : hash.slice(queryStart + 1)));
    const page = routes.get(path);
    const node = page ? page({ query, signal: previousRoute.signal }) : el("section", { class: "page" }, [
      el("h1", { class: "display-title", text: "Page not found" }),
      emptyState("This address isn’t part of the journal.", "Return home", "#/")
    ]);

    mount.replaceChildren(node);
    const heading = node.querySelector("h1");
    const journal = "VeeJay — Independent poetry journal";
    document.title = path === "#/" ? journal : `${heading.textContent} | VeeJay`;
    heading.tabIndex = -1;
    if (event) {
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    onRoute(path, query);
  }

  window.addEventListener("hashchange", render);
  render();
}
