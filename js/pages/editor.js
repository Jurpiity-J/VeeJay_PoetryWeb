import { downloadPoemImage, downloadPoemText, imageFormatSelect, paintPoemImage } from "../export.js";
import { getPoemTags, normalizeCollectionName, poemHref } from "../poems.repo.js";
import { clearDraft, loadDraft, loadUserPoems, saveDraft, saveUserPoem } from "../store.js";
import { el, emptyState, field, link, toast } from "../ui.js";

const privateArchive = "#/library?scope=private";

function localDate() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(value => String(value).padStart(2, "0"))
    .join("-");
}

export default function Editor({ query, signal }) {
  const savedPoems = loadUserPoems();
  const original = query.id ? savedPoems.find(poem => poem.id === query.id) : null;
  if (query.id && !original) {
    return el("section", { class: "page" }, [
      el("h1", { class: "display-title", text: "Private poem not found" }),
      emptyState("Open a saved poem from your private archive.", "Private poems", privateArchive)
    ]);
  }

  const draft = loadDraft(original?.id);
  let savedDraft = JSON.stringify(draft);
  let didSave = false;
  const title = el("input", {
    class: "input", type: "text", placeholder: "Untitled", required: "",
    value: draft.title ?? original?.title ?? "",
    autocomplete: "off"
  });
  const collection = el("input", {
    class: "input", type: "text", placeholder: "Optional",
    value: draft.collection ?? original?.collection ?? ""
  });
  const tags = el("input", {
    class: "input", type: "text", placeholder: "Use commas",
    value: draft.tags ?? (original ? getPoemTags(original).join(", ") : "")
  });
  const content = el("textarea", {
    class: "textarea", placeholder: "Start writing here…", required: "", dir: "auto"
  });
  content.value = draft.content ?? original?.content ?? "";
  const format = imageFormatSelect(draft.format ?? original?.format);

  const saveStatus = el("p", { class: "save-status", role: "status" });
  const wordCount = el("p", { class: "word-count" });
  const canvas = el("canvas", { class: "image-preview", role: "img", "aria-label": "Poem image preview" });
  const previewStatus = el("p", { class: "preview-status", role: "status", hidden: "" });
  const exportButton = el("button", { class: "btn", type: "button", text: "Download PNG" });
  const textButton = el("button", { class: "text-link", type: "button", text: "Download text" });
  const discardButton = el("button", {
    class: "text-link", type: "button", text: original ? "Discard edits" : "Clear draft"
  });
  let previewFrame;

  function draftValues() {
    return {
      title: title.value,
      content: content.value,
      collection: collection.value,
      tags: tags.value,
      format: format.value
    };
  }

  function updateStatus(message) {
    if (saveStatus.textContent !== message) saveStatus.textContent = message;
  }

  function updatePreview() {
    cancelAnimationFrame(previewFrame);
    const body = content.value.trim();
    const count = body ? body.split(/\s+/u).length : 0;
    wordCount.textContent = count + (count === 1 ? " word" : " words");
    textButton.disabled = !body && !title.value.trim();
    exportButton.disabled = true;

    previewFrame = requestAnimationFrame(() => {
      const fits = paintPoemImage(canvas, title.value.trim() || "Untitled",
        body ? content.value : "Your words will appear here.", format.value);
      canvas.hidden = !fits;
      previewStatus.hidden = fits;
      if (!fits) previewStatus.textContent = "This poem doesn’t fit the selected image. Try a taller format or download the text.";
      exportButton.disabled = !body || !fits;
    });
  }

  function autosave() {
    title.setCustomValidity("");
    content.setCustomValidity("");
    try {
      const values = draftValues();
      saveDraft(values, original?.id);
      savedDraft = JSON.stringify(values);
      updateStatus("Draft saved on this device");
    } catch {
      updateStatus("Draft could not be saved. Download a text copy to keep your changes.");
    }
    updatePreview();
  }

  const form = el("form", { class: "studio-form" }, [
    field("Title", title),
    field("Poem", content),
    el("div", { class: "studio-metadata" }, [
      field("Collection", collection),
      field("Tags", tags)
    ]),
    el("div", { class: "studio-status" }, [saveStatus, wordCount]),
    el("div", { class: "studio-actions" }, [
      el("button", { class: "btn primary", type: "submit", text: original ? "Save changes" : "Save private poem" }),
      textButton,
      discardButton
    ])
  ]);

  form.addEventListener("input", autosave);
  format.addEventListener("change", autosave);
  textButton.addEventListener("click", () => downloadPoemText(title.value, content.value));
  exportButton.addEventListener("click", async () => {
    exportButton.disabled = true;
    await downloadPoemImage(canvas, title.value);
    if (!signal.aborted) updatePreview();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (didSave) return;
    if (!title.value.trim()) {
      title.setCustomValidity("Enter a title for this poem.");
      title.reportValidity();
      return;
    }
    if (!content.value.trim()) {
      content.setCustomValidity("Enter the text of your poem.");
      content.reportValidity();
      return;
    }

    const id = original?.id || crypto.randomUUID?.() || "poem-" + Date.now() + "-" + Math.random().toString(36).slice(2);
    const poem = {
      id,
      title: title.value.trim(),
      content: content.value,
      date: original?.date || localDate(),
      collection: normalizeCollectionName(collection.value),
      tags: [...new Set(tags.value.split(",").map(tag => tag.trim()).filter(Boolean))],
      format: format.value
    };

    try {
      saveUserPoem(poem);
    } catch {
      updateStatus("The poem could not be saved. Download a text copy to keep your work.");
      return;
    }

    didSave = true;
    try {
      if (JSON.stringify(loadDraft(original?.id)) === savedDraft) clearDraft(original?.id);
    } catch {
      // The saved poem is already durable, even if updating the separate draft failed.
    }
    toast("Poem saved to your private archive.");
    location.hash = poemHref(id, { scope: "private", from: privateArchive });
  });

  discardButton.addEventListener("click", () => {
    const prompt = original ? "Discard the draft changes to this poem?" : "Clear this draft?";
    if (!window.confirm(prompt)) return;
    try {
      clearDraft(original?.id);
    } catch {
      updateStatus("The draft could not be cleared.");
      return;
    }
    if (original) {
      location.hash = poemHref(original.id, { scope: "private", from: privateArchive });
      return;
    }

    savedDraft = "{}";
    for (const input of [title, content, collection, tags]) {
      input.value = "";
      input.setCustomValidity("");
    }
    updateStatus("Draft cleared");
    updatePreview();
    title.focus();
  });

  document.addEventListener("themechange", updatePreview, { signal });
  signal.addEventListener("abort", () => cancelAnimationFrame(previewFrame), { once: true });
  if (Object.keys(draft).length) updateStatus("Draft restored");
  updatePreview();

  return el("section", { class: "page studio" }, [
    el("header", { class: "page-header studio-header" }, [
      el("div", {}, [
        el("h1", { class: "display-title", text: original ? "Revise poem" : "Writing studio" }),
        el("p", { class: "page-deck", text: "Drafts and saved poems stay in this browser." })
      ]),
      link("Private poems", privateArchive)
    ]),
    el("div", { class: "studio-layout" }, [
      form,
      el("section", { class: "studio-preview", "aria-labelledby": "preview-title" }, [
        el("h2", { id: "preview-title", text: "Image preview" }),
        el("div", { class: "preview-surface" }, [canvas, previewStatus]),
        el("div", { class: "preview-tools" }, [field("Image format", format), exportButton])
      ])
    ])
  ]);
}
