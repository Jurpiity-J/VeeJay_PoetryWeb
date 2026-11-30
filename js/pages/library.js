import { compareNewest, getAllPoems, getPoemTags, poemEntry, poemHref } from "../poems.repo.js";
import { loadReadingList, loadUserPoems } from "../store.js";
import { el, emptyState, field, select } from "../ui.js";

const scopes = [
  ["public", "Published poems"],
  ["saved", "Reading list"],
  ["private", "Private poems"]
];

const sorting = [
  ["new", "Newest first"],
  ["old", "Oldest first"],
  ["az", "Title A–Z"]
];

const emptyMessages = {
  public: ["Published poems will appear here as they’re released."],
  saved: ["Save a published poem to find it here again.", "Browse published poems", "#/library"],
  private: ["Poems you save in the studio appear here on this device.", "Open writing studio", "#/editor"]
};

export default function Library({ query }) {
  const published = getAllPoems();
  const privatePoems = loadUserPoems();
  const readingList = new Set(loadReadingList());
  const sources = {
    public: published,
    saved: published.filter(poem => readingList.has(poem.id)),
    private: privatePoems
  };

  const search = el("input", {
    class: "input", type: "search", placeholder: "Title, theme or a line", value: query.q || ""
  });
  const scope = select(scopes);
  const theme = select([]);
  const sort = select(sorting);
  const status = el("p", { class: "result-count", role: "status" });
  const list = el("div", { class: "entry-list" });
  let archiveHash;

  if (scopes.some(([value]) => value === query.scope)) scope.value = query.scope;
  if (sorting.some(([value]) => value === query.sort)) sort.value = query.sort;

  const reset = el("button", {
    class: "text-link", type: "button", text: "Clear search and theme",
    onclick() {
      search.value = "";
      theme.value = "";
      render();
      search.focus();
    }
  });

  const random = el("button", {
    class: "btn", type: "button", text: "Surprise me",
    onclick() {
      const poem = published[Math.floor(Math.random() * published.length)];
      if (poem) location.hash = poemHref(poem.id, { from: archiveHash });
    }
  });
  function updateThemes(selected) {
    const tags = [...new Set(sources[scope.value].flatMap(getPoemTags))].sort((a, b) => a.localeCompare(b));
    const choices = [["", "All themes"], ...tags.map(tag => [tag, tag])];
    theme.replaceChildren(...choices.map(([value, label]) => el("option", { value, text: label })));
    theme.value = tags.includes(selected) ? selected : "";
    theme.disabled = !tags.length;
  }

  function syncAddress() {
    if (location.hash !== archiveHash) history.replaceState(null, "", archiveHash);
  }

  function render(updateAddress = true) {
    random.hidden = scope.value !== "public" || !published.length;
    const queryText = search.value.trim();
    const searchTerm = queryText.toLocaleLowerCase();
    const params = new URLSearchParams();
    if (scope.value !== "public") params.set("scope", scope.value);
    if (scope.value !== "private" && queryText) params.set("q", queryText);
    if (scope.value !== "private" && theme.value) params.set("tag", theme.value);
    if (sort.value !== "new") params.set("sort", sort.value);
    const filters = params.toString();
    archiveHash = filters ? `#/library?${filters}` : "#/library";
    if (updateAddress) syncAddress();

    const results = sources[scope.value].filter(poem => {
      const tags = getPoemTags(poem);
      return (!theme.value || tags.includes(theme.value)) &&
        [poem.title, poem.content, poem.collection, ...tags].join(" ").toLocaleLowerCase().includes(searchTerm);
    });
    if (sort.value === "az") results.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort.value === "old") results.sort((a, b) => compareNewest(b, a));
    else results.sort(compareNewest);

    status.textContent = `${results.length} ${results.length === 1 ? "poem" : "poems"}`;
    if (results.length) {
      const context = { scope: scope.value === "private" ? "private" : undefined, from: archiveHash };
      list.replaceChildren(...results.map(poem => poemEntry(poem, context)));
    } else if (searchTerm || theme.value) {
      const message = emptyState("No poems match these filters.");
      message.append(reset);
      list.replaceChildren(message);
    } else {
      list.replaceChildren(emptyState(...emptyMessages[scope.value]));
    }
  }

  scope.addEventListener("change", () => {
    updateThemes(theme.value);
    render();
  });
  search.addEventListener("input", () => render(false));
  search.addEventListener("change", syncAddress);
  theme.addEventListener("change", () => render());
  sort.addEventListener("change", () => render());
  updateThemes(query.tag);
  render(false);

  return el("section", { class: "page archive" }, [
    el("header", { class: "page-header" }, [
      el("h1", { class: "display-title", text: "The archive" }),
      el("p", { class: "page-deck", text: "Find poems by title, theme or a line you remember." })
    ]),
    el("div", { class: "archive-controls", role: "group", "aria-label": "Archive filters" }, [
      field("Search", search),
      field("Browse", scope),
      field("Theme", theme),
      field("Sort by", sort)
    ]),
    el("div", { class: "results-bar" }, [status, random]),
    list
  ]);
}
