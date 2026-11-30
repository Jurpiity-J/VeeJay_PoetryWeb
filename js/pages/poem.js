import { downloadPoemText, exportPoem, imageFormatSelect } from "../export.js";
import { getAllPoems, getPoemTags, normalizeCollectionName } from "../poems.repo.js";
import { loadReadingList, loadUserPoems, toggleReadingList } from "../store.js";
import { el, emptyState, field, link, toast } from "../ui.js";

export default function Poem({ query }) {
  const published = query.scope === "private" ? undefined : getAllPoems().find(entry => entry.id === query.id);
  const poem = published || loadUserPoems().find(entry => entry.id === query.id);
  const archive = published ? "#/library" : "#/library?scope=private";

  if (!poem) {
    const back = query.scope === "private" ? archive : "#/library";
    return el("section", { class: "page" }, [
      el("h1", { class: "display-title", text: "Poem not found" }),
      emptyState("This poem is unavailable at this address.", "Return to the archive", back)
    ]);
  }

  const previous = /^#\/(?:library|collection)(?:\?|$)/.test(query.from || "") ? query.from : archive;
  const back = link(previous.startsWith("#/collection?") ? "Back to collection" : "Back to archive",
    previous, "text-link back-link");
  const title = el("h1", { class: "display-title", text: poem.title });
  const collectionName = normalizeCollectionName(poem.collection);
  const collection = published
    ? link(collectionName, "#/collection?" + new URLSearchParams({ name: collectionName }))
    : el("span", { text: "Private poem · " + collectionName });
  const metadata = [collection];
  if (poem.date) metadata.push(el("time", { datetime: poem.date, text: poem.date }));

  const tags = getPoemTags(poem);
  const poemText = el("div", { class: "poem-text", text: poem.content, dir: "auto" });
  const mode = el("button", { class: "btn", type: "button", text: "Focus mode", "aria-pressed": "false" });
  const format = imageFormatSelect(poem.format);

  const copy = el("button", { class: "text-link", type: "button", text: "Copy text", async onclick() {
    try {
      await navigator.clipboard.writeText(poem.title + "\n\n" + poem.content);
      toast("Poem copied.");
    } catch {
      toast("Clipboard unavailable. Use Download text to keep a copy.");
    }
  } });
  const download = el("button", {
    class: "text-link", type: "button", text: "Download text",
    onclick: () => downloadPoemText(poem.title, poem.content)
  });
  const image = el("button", {
    class: "btn", type: "button", text: "Download PNG", async onclick() {
      image.disabled = true;
      await exportPoem(poem.title, poem.content, format.value);
      image.disabled = false;
    }
  });

  const actions = [copy, download];
  if (published) {
    const bookmark = el("button", { class: "text-link", type: "button", text: "Save to reading list" });
    function updateBookmark(saved) {
      bookmark.setAttribute("aria-pressed", String(saved));
      bookmark.textContent = saved ? "Remove from reading list" : "Save to reading list";
    }
    updateBookmark(loadReadingList().includes(poem.id));
    bookmark.addEventListener("click", () => {
      try {
        const saved = toggleReadingList(poem.id);
        updateBookmark(saved);
        toast(saved ? "Saved to your reading list." : "Removed from your reading list.");
      } catch {
        toast("The reading list is unavailable.");
      }
    });
    actions.unshift(bookmark);
  } else {
    actions.unshift(link("Edit poem", "#/editor?" + new URLSearchParams({ id: poem.id })));
  }

  const reader = el("article", { class: "page reader" }, [
    el("div", { class: "reader-top" }, [back, mode]),
    el("header", { class: "reader-header" }, [
      el("div", { class: "entry-meta reader-meta" }, metadata),
      title,
      ...(tags.length ? [el("ul", { class: "reader-tags", "aria-label": "Themes" },
        tags.map(tag => el("li", {}, [published
          ? el("a", { href: "#/library?" + new URLSearchParams({ tag }), text: tag })
          : el("span", { text: tag })])))] : [])
    ]),
    poemText,
    el("div", { class: "reader-tools" }, [
      el("div", { class: "reader-actions" }, actions),
      el("div", { class: "preview-tools" }, [field("Image format", format), image])
    ])
  ]);

  function setFocusMode(enabled) {
    reader.classList.toggle("is-focused", enabled);
    mode.setAttribute("aria-pressed", String(enabled));
    mode.textContent = enabled ? "Exit focus mode" : "Focus mode";
  }

  mode.addEventListener("click", () => setFocusMode(!reader.classList.contains("is-focused")));
  reader.addEventListener("keydown", event => {
    if (event.key === "Escape" && reader.classList.contains("is-focused")) {
      setFocusMode(false);
      mode.focus();
    }
  });
  return reader;
}
