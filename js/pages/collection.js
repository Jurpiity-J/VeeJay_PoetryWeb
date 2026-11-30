import { el, emptyState, link } from "../ui.js";
import { compareNewest, filterByCollection, getAllPoems, normalizeCollectionName, poemEntry } from "../poems.repo.js";

export default function Collection({ query }) {
  const name = query.name?.trim() ? normalizeCollectionName(query.name) : "";
  const poems = name ? filterByCollection(getAllPoems(), name).sort(compareNewest) : [];
  const from = `#/collection?${new URLSearchParams({ name })}`;
  return el("section", { class: "page" }, [
    link("All collections", "#/collections", "text-link back-link"),
    el("header", { class: "page-header" }, [
      el("h1", { class: "display-title", text: name || "Collection not found" }),
      el("p", { class: "page-deck", text: `${poems.length} ${poems.length === 1 ? "poem" : "poems"}` })
    ]),
    el("div", { class: "entry-list" }, poems.length
      ? poems.map(poem => poemEntry(poem, { from }))
      : [emptyState("There are no published poems here.", "Browse the archive", "#/library")])
  ]);
}
