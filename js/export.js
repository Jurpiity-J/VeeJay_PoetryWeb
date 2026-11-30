import { downloadFile, select, toast } from "./ui.js";

const WIDTH = 1080;
const MARGIN = 94;
const FORMATS = new Map([
  ["portrait", { height: 1350, label: "Portrait · 4:5" }],
  ["square", { height: 1080, label: "Square · 1:1" }],
  ["story", { height: 1920, label: "Story · 9:16" }]
]);
const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null;

export function imageFormatSelect(initial = "portrait") {
  const control = select([...FORMATS].map(([value, { label }]) => [value, label]));
  control.value = FORMATS.has(initial) ? initial : "portrait";
  return control;
}

export function downloadPoemText(title, content) {
  const text = title.trim() ? title.trim() + "\n\n" + content : content;
  downloadFile(new Blob([text], { type: "text/plain;charset=utf-8" }), title, "txt");
}

function wrapLines(text, ctx, maxLines) {
  const width = WIDTH - MARGIN * 2;
  const lines = [];

  for (const sourceLine of text.split(/\r\n?|\n/)) {
    let line = "";
    const tokens = sourceLine.replace(/\t/g, "    ").match(/ +|[^ ]+/gu) || [];
    for (const token of tokens) {
      if (ctx.measureText(line + token).width <= width) {
        line += token;
        continue;
      }

      if (line) {
        lines.push(line);
        line = "";
      }
      if (lines.length >= maxLines) return null;

      if (ctx.measureText(token).width <= width) {
        line = token;
        continue;
      }

      // Wrap unusually long words or indentation without splitting a grapheme cluster.
      const graphemes = segmenter ? segmenter.segment(token) : Array.from(token);
      for (const grapheme of graphemes) {
        const character = typeof grapheme === "string" ? grapheme : grapheme.segment;
        if (line && ctx.measureText(line + character).width > width) {
          lines.push(line);
          line = "";
          if (lines.length >= maxLines) return null;
        }
        if (ctx.measureText(character).width > width) return null;
        line += character;
      }
    }
    lines.push(line);
    if (lines.length > maxLines) return null;
  }
  return lines;
}

export function paintPoemImage(canvas, title, content, format) {
  canvas.width = WIDTH;
  canvas.height = (FORMATS.get(format) || FORMATS.get("portrait")).height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const bodyTop = 172;
  const titleGap = 34;
  const bottomRule = canvas.height - 118;
  const available = bottomRule - 34 - bodyTop;
  const night = document.documentElement.dataset.mood === "ember";
  const palette = night
    ? { paper: "#1b1a18", ink: "#f5eee4", accent: "#f1a18e" }
    : { paper: "#f6f1e8", ink: "#27221e", accent: "#a53c2c" };
  const serif = "Georgia, serif";

  for (let size = 44; size >= 24; size -= 2) {
    const titleSize = size + 18;
    const titleLeading = titleSize * 1.24;
    const bodyLeading = size * 1.46;

    ctx.font = titleSize + "px " + serif;
    const head = wrapLines(title, ctx, Math.floor((available - titleGap) / titleLeading));
    if (!head) continue;
    const bodySpace = available - head.length * titleLeading - titleGap;

    ctx.font = size + "px " + serif;
    const body = wrapLines(content, ctx, Math.floor(bodySpace / bodyLeading));
    if (!body) continue;

    ctx.fillStyle = palette.paper;
    ctx.fillRect(0, 0, WIDTH, canvas.height);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MARGIN, 124);
    ctx.lineTo(WIDTH - MARGIN, 124);
    ctx.moveTo(MARGIN, bottomRule);
    ctx.lineTo(WIDTH - MARGIN, bottomRule);
    ctx.stroke();

    ctx.textBaseline = "top";
    ctx.fillStyle = palette.accent;
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText("VEEJAY / POETRY", MARGIN, 76);

    ctx.fillStyle = palette.ink;
    ctx.font = titleSize + "px " + serif;
    let y = bodyTop;
    for (const line of head) {
      ctx.fillText(line, MARGIN, y);
      y += titleLeading;
    }

    ctx.font = size + "px " + serif;
    y += titleGap;
    for (const line of body) {
      ctx.fillText(line, MARGIN, y);
      y += bodyLeading;
    }

    ctx.font = "25px system-ui, sans-serif";
    ctx.fillText("VeeJay", MARGIN, bottomRule + 22);
    return true;
  }
  return false;
}

export async function downloadPoemImage(canvas, title) {
  try {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG encoding failed.");
    downloadFile(blob, title, "png");
    toast("Image downloaded.");
  } catch {
    toast("Image export failed. You can still download the text.");
  }
}

export async function exportPoem(title, content, format) {
  const canvas = document.createElement("canvas");
  if (!paintPoemImage(canvas, title, content, format)) {
    toast("This poem doesn’t fit the selected image. Try a taller format or download the text.");
    return;
  }
  await downloadPoemImage(canvas, title);
}
