const KEY = {
  mood: "veejay.mood",
  drafts: "veejay.drafts",
  userPoems: "veejay.userPoems"
};

export function getMood(){
  try {return localStorage.getItem(KEY.mood) || "violet";} catch {return "violet";}
}
export function setMood(v){
  try {localStorage.setItem(KEY.mood, v);} catch {}
}

export function loadDraft(){
  try { return JSON.parse(localStorage.getItem(KEY.drafts) || "{}") || {}; }
  catch { return {}; }
}
export function saveDraft(draft){
  localStorage.setItem(KEY.drafts, JSON.stringify(draft));
}

/** NEW: user poems library **/
export function loadUserPoems(){
  try { const value=JSON.parse(localStorage.getItem(KEY.userPoems) || "[]"); return Array.isArray(value)?value:[]; }
  catch { return []; }
}
export function saveUserPoems(poems){
  localStorage.setItem(KEY.userPoems, JSON.stringify(poems));
}
export function addUserPoem(poem){
  const poems = loadUserPoems();
  poems.unshift(poem); // newest first
  saveUserPoems(poems);
  return poems;
}