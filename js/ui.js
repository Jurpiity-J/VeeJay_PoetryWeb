export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, value);
    }
  }
  node.append(...children);
  return node;
}

let toastTimer;

export function toast(message) {
  const notice = document.getElementById("toast");
  notice.textContent = message;
  notice.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    notice.classList.remove("show");
    notice.textContent = "";
  }, 3400);
}

export function link(label, href, className = "text-link") {
  return el("a", { class: className, href }, [
    document.createTextNode(label),
    el("span", { class: "link-arrow", "aria-hidden": "true" })
  ]);
}

export function emptyState(message, action, href) {
  const children = [el("p", { text: message })];
  if (action) children.push(link(action, href));
  return el("div", { class: "empty-state" }, children);
}

export function field(label, input) {
  return el("label", { class: "field" }, [el("span", { text: label }), input]);
}

export function select(options) {
  return el("select", { class: "input" }, options.map(([value, label]) =>
    el("option", { value, text: label })
  ));
}

export function excerpt(text, limit = 150) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= limit) return normalized;
  const shortened = normalized.slice(0, limit - 1);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${lastSpace > limit * 0.7 ? shortened.slice(0, lastSpace) : shortened}…`;
}

export function downloadFile(blob, title, extension) {
  const filename = title.trim().replace(/[\p{C}/\\:*?"<>|]+/gu, "-").slice(0, 80).trim();
  const url = URL.createObjectURL(blob);
  const anchor = el("a", { href: url, download: `${filename || "veejay-poem"}.${extension}` });
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
