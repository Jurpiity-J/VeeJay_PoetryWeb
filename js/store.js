const KEYS = {
  mood: "veejay.mood",
  drafts: "veejay.drafts",
  userPoems: "veejay.userPoems",
  readingList: "veejay.readingList"
};

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function readListForUpdate(key) {
  // Surface unreadable storage to the caller before replacing its contents.
  const list = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(list)) throw new Error("Saved items could not be read.");
  return list;
}

function draftKey(id) {
  return id ? `${KEYS.drafts}.${id}` : KEYS.drafts;
}

export function getMood() {
  try {
    return localStorage.getItem(KEYS.mood) === "ember" ? "ember" : "violet";
  } catch {
    return "violet";
  }
}

export function setMood(mood) {
  try {
    localStorage.setItem(KEYS.mood, mood);
  } catch {
    // The chosen theme still applies for this visit.
  }
}

export function loadDraft(id) {
  const draft = read(draftKey(id), {});
  return draft && typeof draft === "object" && !Array.isArray(draft) ? draft : {};
}

export function saveDraft(draft, id) {
  localStorage.setItem(draftKey(id), JSON.stringify(draft));
}

export function clearDraft(id) {
  localStorage.removeItem(draftKey(id));
}

export function loadUserPoems() {
  const poems = read(KEYS.userPoems, []);
  return Array.isArray(poems) ? poems.filter(poem =>
    typeof poem?.id === "string" && typeof poem.title === "string" && typeof poem.content === "string"
  ) : [];
}

export function saveUserPoem(poem) {
  const poems = readListForUpdate(KEYS.userPoems);
  const index = poems.findIndex(entry => entry?.id === poem.id);
  if (index === -1) poems.unshift(poem);
  else poems[index] = { ...poems[index], ...poem };
  localStorage.setItem(KEYS.userPoems, JSON.stringify(poems));
}

export function loadReadingList() {
  const ids = read(KEYS.readingList, []);
  return Array.isArray(ids) ? ids : [];
}

export function toggleReadingList(id) {
  const ids = readListForUpdate(KEYS.readingList);
  const saved = ids.includes(id);
  const updated = saved ? ids.filter(entry => entry !== id) : [...ids, id];
  localStorage.setItem(KEYS.readingList, JSON.stringify(updated));
  return !saved;
}
