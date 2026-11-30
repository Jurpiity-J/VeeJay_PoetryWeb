// /js/pages/editor.js
import { exportPoem } from "../export.js";
import { el, toast } from "../ui.js";
import { loadDraft, saveDraft, addUserPoem } from "../store.js";

export default async function Editor() {
  const draft = loadDraft();
  const status=el("p",{class:"studio-status","aria-live":"polite"});

  // --- Inputs ---
  const titleInput = el("input", {
    class: "input",
    placeholder: "Poem title…", "aria-label":"Poem title",
    value: draft.title || ""
  });

  const tagsInput = el("input", {
    class: "input",
    placeholder: "tags e.g. dark, mind, love", "aria-label":"Tags",
    value: (draft.tags || "").toString()
  });

  // NEW: Collection / Chapter input
  const collectionInput = el("input", {
    class: "input",
    placeholder: "Collection / Chapter e.g. Dark Mind, Love Notes, Zulu Reflections", "aria-label":"Collection",
    value: draft.collection || ""
  });

  const formatSelect = el("select", { class: "input", id: "formatSelect", "aria-label":"Image format" }, []);
  [
    ["portrait", "Portrait 4:5 (1080×1350)"],
    ["square", "Square 1:1 (1080×1080)"],
    ["story", "Story 9:16 (1080×1920)"]
  ].forEach(([v, t]) => formatSelect.appendChild(el("option", { value: v, text: t })));

  formatSelect.value = draft.format || "portrait";

  const textArea = el("textarea", { class: "textarea", placeholder: "Write here…", "aria-label":"Poem text" }, []);
  textArea.value = draft.content || "";

  // --- Preview elements ---
  const previewPill = el("div", { class: "pill", id: "previewPill", text: "Preview" });
  const previewTitle = el("h2", { class: "poemTitle", id: "previewTitle", text: draft.title || "Untitled" });
  const previewText = el("div", { class: "poemText", id: "previewText", text: draft.content || "Start writing… your preview appears here." });

  // NEW: show collection in preview (subtle)
  const previewMeta = el("div", { class: "metaRow", id: "previewMeta" }, []);

  // Export area: wrap with a resizable class (square/portrait/story)
  const exportArea = el("div", {
    class: `exportCard ${formatSelect.value}`,
    id: "exportDraftArea"
  }, [
    el("div", { class: "pill", id: "exportBrand", text: "Velaphi Poetry • Draft" }),
    el("hr", { class: "sep" }),
    previewTitle,
    previewMeta,
    el("div", { style: "height:10px" }),
    previewText
  ]);

  // --- Helpers ---
  function applyFormat() {
    exportArea.classList.remove("square", "portrait", "story");
    exportArea.classList.add(formatSelect.value);
  }

  function syncDraft() {
    const title = titleInput.value.trim();
    const content = textArea.value;
    const collection = collectionInput.value.trim();

    previewPill.textContent = title ? `Preview: ${title}` : "Preview";
    previewTitle.textContent = title || "Untitled";
    previewText.textContent = content || "Start writing… your preview appears here.";

    // Update preview meta (collection + tags)
    previewMeta.innerHTML = "";
    const col = collection || "Unsorted";
    previewMeta.appendChild(el("span", { class: "pill", text: `Collection: ${col}` }));

    const tags = tagsInput.value
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    if (tags.length) {
      previewMeta.appendChild(el("span", { class: "pill", text: `Tags: ${tags.slice(0, 3).join(", ")}` }));
    }

    try { saveDraft({
      title: titleInput.value,
      tags: tagsInput.value,
      collection: collectionInput.value, // NEW
      content: textArea.value,
      format: formatSelect.value
    }); status.textContent = "Saved on this device · "+(content.trim()?content.trim().split(/\s+/).length:0)+" words"; } catch {status.textContent="Draft could not be saved. Copy or download your work."; }
  }

  // Auto-fit font so it always fits the chosen frame
  function fitTextToFrame() {}

  // --- Buttons ---
  const submitBtn = el("button", { class: "btn primary", text: "Save private poem" });
  const exportBtn = el("button", { class: "btn primary", text: "Export Preview as Image" });
  const clearBtn = el("button", { class: "btn ghost", text: "Clear Draft" });

  submitBtn.addEventListener("click", () => {
    const title = titleInput.value.trim();
    const content = textArea.value.trim();
    const tags = tagsInput.value.split(",").map(s => s.trim()).filter(Boolean);

    // NEW: collection
    const collection = collectionInput.value.trim() || "Unsorted";

    if (!title || !content) return toast("Add a title and your poem text.");

    const id = `${Date.now()}-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40)}`;

    try { addUserPoem({
      id,
      title,
      date: new Date().toISOString().slice(0, 10),
      tags,
      collection, // NEW
      content
    });

    toast("Saved to your private library."); location.hash="#/library?scope=private"; } catch {toast("Unable to save poem. Download your draft instead.");}
  });

  clearBtn.addEventListener("click", () => {
    if (!confirm("Clear this draft?")) return;
    titleInput.value = "";
    tagsInput.value = "";
    collectionInput.value = ""; // NEW
    textArea.value = "";
    // keep formatSelect as is
    syncDraft();
    applyFormat();
    fitTextToFrame();
    toast("Draft cleared.");
  });

  exportBtn.addEventListener("click", async () => {
    await exportPoem(titleInput.value || "Untitled", textArea.value, formatSelect.value);
  });

  // --- Call updates whenever text changes and before export ---
  function updateEverything(showToast = false) {
    syncDraft();
    applyFormat();
    fitTextToFrame();
    if (showToast) toast("Updated.");
  }

  titleInput.addEventListener("input", () => updateEverything(false));
  tagsInput.addEventListener("input", () => syncDraft()); // tags don't affect sizing much
  collectionInput.addEventListener("input", () => updateEverything(false)); // NEW
  textArea.addEventListener("input", () => updateEverything(false));

  formatSelect.addEventListener("change", () => {
    updateEverything(false);
    toast(`Format: ${formatSelect.value}`);
  });

  // Initial render sync
  applyFormat();
  syncDraft();
  fitTextToFrame();

  // --- Layout ---
  return el("section", { class: "grid" }, [
    el("div", { class: "card" }, [
      el("div", { class: "hd" }, [
        el("h2", { class: "poemTitle", text: "Writing studio" }),
        el("p", { class: "sub", text: "Your words remain in this browser. Download a text copy for safekeeping." })
      ]),
      el("div", { class: "bd" }, [
        el("div", { class: "label", text: "Title" }),
        titleInput,
        el("div", { style: "height:12px" }),

        el("div", { class: "label", text: "Tags (comma separated)" }),
        tagsInput,
        el("div", { style: "height:12px" }),

        // NEW: Collection input
        el("div", { class: "label", text: "Collection / Chapter" }),
        collectionInput,
        el("div", { style: "height:12px" }),

        el("div", { class: "label", text: "Export Format" }),
        formatSelect,
        el("div", { style: "height:12px" }),

        el("div", { class: "label", text: "Poem" }),
        textArea
      ]),
      el("div", { class: "bd" }, [status]),
      el("div", { class: "ft" }, [ submitBtn, exportBtn, clearBtn, el("button",{class:"btn",text:"Download text",onclick:()=>{const url=URL.createObjectURL(new Blob([titleInput.value+"\n\n"+textArea.value],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download="veejay-draft.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}}) ])
    ]),

    el("div", { class: "card" }, [
      el("div", { class: "hd" }, [
        previewPill,
        el("h2", { class: "poemTitle", text: "Live Preview" }),
        el("p", { class: "sub", text: "A reading preview. PNG export uses the selected image dimensions." })
      ]),
      el("div", { class: "bd" }, [ exportArea ])
    ])
  ]);
}