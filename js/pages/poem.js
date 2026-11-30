// /js/pages/poem.js
import { poems as seedPoems } from "../poems.data.js";
import { loadUserPoems } from "../store.js";
import { exportPoem } from "../export.js";
import { el, toast } from "../ui.js";

export default async function Poem({ query }) {
  // Combine user-submitted poems + built-in poems
  const poems = [...loadUserPoems(), ...seedPoems.filter(p=>p.content?.trim() && p.content.trim()!=="...")];
  const p = poems.find(x => x.id === query.id) ;
  if (!p) return el("section", {class:"reader"}, [el("h1",{text:"Poem not found"}),el("a",{href:"#/library",text:"Return to archive"})]);

  // --- Read Mode helpers ---
  const root = document.documentElement;

  function setReadMode(on) {
    root.classList.toggle("readmode", !!on);
    // Update button label (if exists)
    if (readModeBtn) {
      readModeBtn.textContent = on ? "Exit Read Mode" : "Read Mode";
    }
  }

  function isReadMode() {
    return root.classList.contains("readmode");
  }

  function toggleReadMode() {
    setReadMode(!isReadMode());
    toast(isReadMode() ? "Read Mode: ON" : "Read Mode: OFF");
  }

  // Exit read mode on Escape
  function onKeyDown(e) {
    if (e.key === "Escape" && isReadMode()) {
      setReadMode(false);
      toast("Read Mode: OFF");
    }
  }
  window.addEventListener("keydown", onKeyDown);

  // --- Format selector (same as editor) ---
  const formatSelect = el("select", { class: "input", id: "formatSelect" }, []);
  [
    ["portrait", "Portrait 4:5 (1080×1350)"],
    ["square", "Square 1:1 (1080×1080)"],
    ["story", "Story 9:16 (1080×1920)"]
  ].forEach(([v, t]) => formatSelect.appendChild(el("option", { value: v, text: t })));
  formatSelect.value = "portrait";

  const poemText = el("div", {class:"poemText",text:p.content});
  // --- Buttons ---
  const exportBtn = el("button", { class: "btn primary", id: "exportBtn", text: "Export as Image" });
  const copyBtn = el("button", { class: "btn ghost", id: "copyBtn", text: "Copy Text" });
  const readModeBtn = el("button", { class: "btn", id: "readModeBtn", text: "Read Mode" });

  readModeBtn.addEventListener("click", toggleReadMode);

  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(`${p.title}\n\n${p.content}`); toast("Copied."); } catch { toast("Clipboard unavailable."); }
  });

  exportBtn.addEventListener("click", async () => {


    // Ensure correct format + fit before export


    await exportPoem(p.title,p.content,formatSelect.value);
  });

  formatSelect.addEventListener("change", () => {


    toast(`Format: ${formatSelect.value}`);
  });

  // Initial fit after paint
  requestAnimationFrame(() => {


  });

  const isPublic=seedPoems.some(x=>x.id===p.id);
  const bookmark=el("button",{class:"btn",text:"Save to reading list"});
  function saved(){try{return JSON.parse(localStorage.getItem("veejay.readingList")||"[]")}catch{return []}}
  function sync(){bookmark.textContent=saved().includes(p.id)?"Remove from reading list":"Save to reading list";bookmark.setAttribute("aria-pressed",String(saved().includes(p.id)));}
  bookmark.addEventListener("click",()=>{try{const ids=saved();localStorage.setItem("veejay.readingList",JSON.stringify(ids.includes(p.id)?ids.filter(id=>id!==p.id):[...ids,p.id]));sync()}catch{toast("Reading list unavailable.")}});sync();
  // --- Page layout ---
  const node = el("section", { class: "card reader" }, [
    el("div", { class: "hd" }, [
      el("div", { class: "metaRow" }, [
        el("span", { class: "pill", text: p.date || "—" }),
        ...(p.tags || []).map(t => el("span", { class: "pill", text: t }))
      ]),
      el("h1", { class: "poemTitle", text: p.title }),
      el("div", {class:"edition",text:"VEEJAY / POETRY"})
    ]),

    el("div", { class: "bd" }, [
      poemText,
      el("label", {class:"label",for:"formatSelect",text:"Image format"}), formatSelect
    ]),

    el("div", { class: "ft" }, [
      readModeBtn,
      exportBtn,
      el("a", { class: "btn", href: "#/library", text: "Back to Library" }),
      copyBtn, ...(isPublic?[bookmark]:[])
    ])
  ]);

  // Cleanup: when leaving this page, remove listeners + exit read mode
  // (Because router swaps DOM, we do a simple hashchange cleanup)
  const onLeave = () => {
    window.removeEventListener("keydown", onKeyDown);
    setReadMode(false);
    window.removeEventListener("hashchange", onLeave);
  };
  window.addEventListener("hashchange", onLeave);

  return node;
}