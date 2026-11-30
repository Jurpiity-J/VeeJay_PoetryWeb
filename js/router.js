import Home from "./pages/home.js";
import Library from "./pages/library.js";
import Poem from "./pages/poem.js";
import Editor from "./pages/editor.js";
import Collections from "./pages/collections.js";
import Collection from "./pages/collection.js";

const routes = {
  "#/": Home,
  "#/library": Library,
  "#/poem": Poem,
  "#/editor": Editor,

  // NEW
  "#/collections": Collections,
  "#/collection": Collection, // expects ?name=
};

let mountEl = null;
let onRouteCb = null;

export function navigate(hash) {
  location.hash = hash;
}

function parseQuery(qs) {
  return Object.fromEntries(new URLSearchParams(qs || ""));
}

function current() {
  const raw = location.hash || "#/";
  const [path, qs] = raw.split("?");
  return { path, query: parseQuery(qs) };
}

export function initRouter({ mount, onRoute }) {
  mountEl = mount;
  onRouteCb = onRoute;

  let generation=0;
  async function render() {
    const version=++generation;
    const { path, query } = current();
    const Page = routes[path] || Home;

    mountEl.innerHTML = "";
    const node = await Page({ query, navigate });
    if(version!==generation)return;
    mountEl.replaceChildren(node);
    window.scrollTo(0,0);

    if (onRouteCb) onRouteCb();
  }

  window.addEventListener("hashchange", render);
  render();
}