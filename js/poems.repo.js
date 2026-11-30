import { poems as seedPoems } from "./poems.data.js";
import { el, excerpt } from "./ui.js";

export function getAllPoems() {
  return seedPoems.filter(poem => poem.content?.trim() && poem.content.trim() !== "...");
}

export function normalizeCollectionName(name) {
  return typeof name === "string" ? name.trim() || "Unsorted" : "Unsorted";
}

export function getPoemTags(poem) {
  return Array.isArray(poem.tags) ? poem.tags.filter(tag => typeof tag === "string") : [];
}

export function compareNewest(a, b) {
  return (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title);
}

export function getCollections(poems) {
  const collections = new Map();
  for (const poem of [...poems].sort(compareNewest)) {
    const name = normalizeCollectionName(poem.collection);
    if (!collections.has(name)) collections.set(name, { name, count: 0, tags: new Set() });
    const collection = collections.get(name);
    collection.count++;
    for (const tag of getPoemTags(poem)) collection.tags.add(tag);
  }
  return [...collections.values()];
}

export function filterByCollection(poems, name) {
  return poems.filter(poem => normalizeCollectionName(poem.collection) === name);
}

export function poemHref(id, { scope, from } = {}) {
  const params = new URLSearchParams({ id });
  if (scope) params.set("scope", scope);
  if (from) params.set("from", from);
  return `#/poem?${params}`;
}

export function poemEntry(poem, options, heading = "h2") {
  const metadata = [normalizeCollectionName(poem.collection)];
  if (poem.date) metadata.push(poem.date);
  return el("a", { class: "entry", href: poemHref(poem.id, options) }, [
    el("span", { class: "entry-meta", text: metadata.join(" · ") }),
    el(heading, { class: "entry-title", text: poem.title || "Untitled" }),
    el("p", { class: "entry-excerpt", text: excerpt(poem.content) }),
    el("span", { class: "entry-arrow link-arrow", "aria-hidden": "true" })
  ]);
}
