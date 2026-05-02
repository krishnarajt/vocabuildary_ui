import { vocabuildaryApi } from "./vocabuildaryApi.js";

export function getProfile() {
  return vocabuildaryApi("/me");
}

export function getRecentReminders({ limit = 5, days } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
  });
  if (days) params.set("days", String(days));
  return vocabuildaryApi(`/recent-reminders?${params.toString()}`);
}

export function getBooks() {
  return vocabuildaryApi("/books");
}

export function getImports({ languageCode = "en", limit = 20 } = {}) {
  const params = new URLSearchParams({
    language_code: languageCode,
    limit: String(limit),
  });
  return vocabuildaryApi(`/imports?${params.toString()}`);
}

export function getLanguages() {
  return vocabuildaryApi("/languages");
}

export function searchWords({ query = "", languageCode = "", limit = 30, offset = 0 } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  if (query.trim()) params.set("query", query.trim());
  if (languageCode) params.set("language_code", languageCode);
  return vocabuildaryApi(`/words?${params.toString()}`);
}

export function getReminderSlots() {
  return vocabuildaryApi("/reminder-slots");
}

export function getLearningPlan() {
  return vocabuildaryApi("/learning-plan");
}

export function getLanguageSkills() {
  return vocabuildaryApi("/language-skills");
}

export function updateLanguageSkill(languageCode, payload) {
  return vocabuildaryApi(`/language-skills/${encodeURIComponent(languageCode)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getLanguageQuiz(languageCode) {
  return vocabuildaryApi(`/language-skills/${encodeURIComponent(languageCode)}/quiz`);
}

export function generateLanguageQuiz(languageCode) {
  return vocabuildaryApi(`/language-skills/${encodeURIComponent(languageCode)}/quiz/generate`, {
    method: "POST",
  });
}

export function scoreLanguageQuiz(languageCode, payload) {
  return vocabuildaryApi(`/language-skills/${encodeURIComponent(languageCode)}/quiz/score`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getWordProgress({ limit = 100 } = {}) {
  return vocabuildaryApi(`/word-progress?limit=${encodeURIComponent(String(limit))}`);
}

export function getLearntWords({ limit = 200, offset = 0 } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  return vocabuildaryApi(`/learnt-words?${params.toString()}`);
}

export function updateSettings(payload) {
  return vocabuildaryApi("/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function sendTestReminder() {
  return vocabuildaryApi("/test-trigger", { method: "POST" });
}

export function updateLearningPlan(payload) {
  return vocabuildaryApi("/learning-plan", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function rebuildLearningPlan() {
  return vocabuildaryApi("/learning-plan/rebuild", { method: "POST" });
}

export function resetWordProgress(wordId) {
  return vocabuildaryApi(`/word-progress/${wordId}/reset`, { method: "POST" });
}

export function startFrequencyImport(payload) {
  return vocabuildaryApi("/imports/frequency", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function startKaikkiImport(payload) {
  return vocabuildaryApi("/imports/kaikki", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createLanguage(payload) {
  return vocabuildaryApi("/languages", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateReminderSlots(payload) {
  return vocabuildaryApi("/reminder-slots", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updateBook(bookId, payload) {
  return vocabuildaryApi(`/books/${bookId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function createBookUpload(payload) {
  return vocabuildaryApi("/books/uploads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function markBookUploadComplete(bookId, payload) {
  return vocabuildaryApi(`/books/${bookId}/upload-complete`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function processBook(bookId) {
  return vocabuildaryApi(`/books/${bookId}/process`, { method: "POST" });
}

export function getBookWords(bookId, { limit = 500, offset = 0 } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  return vocabuildaryApi(`/books/${bookId}/words?${params.toString()}`);
}

export async function uploadBookFile(upload, file) {
  const response = await fetch(upload.url, {
    method: upload.method || "PUT",
    headers: upload.headers || {},
    body: file,
  });
  if (!response.ok) {
    throw new Error("Book upload failed.");
  }
}
