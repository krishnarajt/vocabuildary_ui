export function formatDate(value) {
  if (!value) return "No timestamp";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function displayName(user) {
  return user?.name || user?.email || user?.sub || "Signed in";
}

export function profileFromGatewayUser(user) {
  return {
    name: user?.name || user?.username || "",
    email: user?.email || "",
    gateway_sub: user?.sub || user?.id || "",
    notifications: { provider: "telegram", configured: false },
    telegram: { configured: false },
    apprise: { configured: false },
    learning: {},
    raw_identity_headers: {},
  };
}

export function formatFileSize(value) {
  if (!value) return "Unknown size";
  const units = ["B", "KB", "MB", "GB"];
  let size = Number(value);
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size.toFixed(size >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export function formatDay(value) {
  if (!value) return "Not scheduled";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function formatNumber(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) ? number.toLocaleString() : "0";
}

export function wordTitle(word) {
  return word?.word || "None";
}

export const emptyBookForm = {
  title: "",
  isbn: "",
  author: "",
  language: "English",
  language_code: "en",
  notes: "",
  learning_enabled: false,
};

export const emptyLanguageForm = {
  code: "",
  name: "",
  native_name: "",
  notes: "",
};

export const defaultSettingsForm = {
  notification_provider: "telegram",
  telegram_bot_token: "",
  telegram_chat_id: "",
  apprise_urls: "",
  learning_enabled: true,
  target_language_code: "en",
  target_language_codes: ["en"],
  language_levels: {},
  daily_review_words: "3",
  daily_cloze_words: "1",
  mastery_encounters: "8",
  review_intervals: "1,3,7,14,30,60,120",
};

export const emptyPlanEditor = {
  cloze_word_id: "",
  context_word_ids: [],
};

export function newReminderSlot() {
  return {
    id: "",
    label: "",
    time_of_day: "09:00",
    timezone: "Asia/Kolkata",
    enabled: true,
  };
}

export function languageLevelsFromSkills(skills = []) {
  return Object.fromEntries(
    skills
      .map((skill) => [skill.language?.code, skill.level?.level_code])
      .filter(([languageCode, levelCode]) => languageCode && levelCode)
  );
}

export function settingsFormFromUser(user, current = {}) {
  const learning = user?.learning || {};
  const languageCodes = learning.target_language_codes?.length
    ? learning.target_language_codes
    : [learning.target_language_code || "en"];
  return {
    ...defaultSettingsForm,
    notification_provider:
      user?.notifications?.provider || current.notification_provider || "telegram",
    telegram_bot_token: "",
    telegram_chat_id: current.telegram_chat_id || user?.telegram?.chat_id || "",
    apprise_urls: "",
    learning_enabled: learning.enabled ?? true,
    target_language_code: languageCodes[0] || "en",
    target_language_codes: languageCodes,
    language_levels: current.language_levels || {},
    daily_review_words: String(learning.daily_review_words ?? 3),
    daily_cloze_words: String(learning.daily_cloze_words ?? 1),
    mastery_encounters: String(learning.mastery_encounters ?? 8),
    review_intervals: (learning.review_intervals || [1, 3, 7, 14, 30, 60, 120]).join(","),
  };
}

export function planEditorFromPlan(plan) {
  return {
    cloze_word_id: plan?.cloze_word?.id ? String(plan.cloze_word.id) : "",
    context_word_ids: (plan?.context_words || [])
      .map((word) => Number(word.id))
      .filter(Boolean),
  };
}
