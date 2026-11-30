import { el, emptyState } from "../ui.js";
import { getAllPoems, getCollections } from "../poems.repo.js";

export default function Collections() {
  const collections = getCollections(getAllPoems());
  return el("section", { class: "page" }, [
    el("header", { class: "page-header" }, [
      el("h1", { class: "display-title", text: "Collections" }),
      el("p", { class: "page-deck", text: "Published poems gathered by theme." })
    ]),
    el("div", { class: "entry-list" }, collections.length ? collections.map(collection => {
      const tags = [...collection.tags].slice(0, 4);
      const count = `${collection.count} ${collection.count === 1 ? "poem" : "poems"}`;
      const children = [
        el("span", { class: "entry-meta", text: count }),
        el("h2", { class: "entry-title", text: collection.name }),
        el("span", { class: "entry-arrow link-arrow", "aria-hidden": "true" })
      ];
      if (tags.length) children.push(el("p", { class: "entry-excerpt", text: tags.join(" · ") }));
      return el("a", {
        class: "entry", href: `#/collection?${new URLSearchParams({ name: collection.name })}`
      }, children);
    }) : [emptyState("Collections will appear as poems are published.", "Browse the archive", "#/library")])
  ]);
}
