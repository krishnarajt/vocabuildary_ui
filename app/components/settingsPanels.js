"use client";

import { Loader2, Save, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { formatNumber } from "@/lib/uiHelpers";

function bandLabel(band) {
  if (!band) return "Uses B1 default until set";
  return `${formatNumber(band.min_frequency_rank)}-${formatNumber(band.max_frequency_rank)} rank`;
}

export function SettingsPanel({
  form,
  languages = [],
  skills = [],
  levels = [],
  saving,
  configured,
  savedHint,
  appriseHint,
  onSubmit,
  onFormChange,
}) {
  const provider = form.notification_provider || "telegram";
  const selectedLanguages = form.target_language_codes?.length
    ? form.target_language_codes
    : [form.target_language_code || "en"];
  const languageRows = (languages.length
    ? languages
    : skills.map((skill) => skill.language).filter(Boolean)
  ).filter((language) => language?.code);
  const levelRows = levels.length
    ? levels
    : [
        { code: "A1", name: "Beginner" },
        { code: "A2", name: "Elementary" },
        { code: "B1", name: "Intermediate" },
        { code: "B2", name: "Upper Intermediate" },
        { code: "C1", name: "Advanced" },
        { code: "C2", name: "Proficient" },
      ];
  const skillsByLanguage = new Map(skills.map((skill) => [skill.language?.code, skill]));
  const selectedLanguageRows = selectedLanguages.map((languageCode) => {
    const language =
      languageRows.find((item) => item.code === languageCode) ||
      skillsByLanguage.get(languageCode)?.language || { code: languageCode, name: languageCode };
    const skill = skillsByLanguage.get(languageCode);
    return { language, skill };
  });

  const updateLanguages = (languageCode, checked) => {
    if (!checked && selectedLanguages.length <= 1) return;
    const next = checked
      ? [...selectedLanguages, languageCode]
      : selectedLanguages.filter((code) => code !== languageCode);
    onFormChange("target_language_codes", [...new Set(next)]);
  };

  const updateLanguageLevel = (languageCode, levelCode) => {
    onFormChange("language_levels", {
      ...(form.language_levels || {}),
      [languageCode]: levelCode,
    });
  };

  return (
    <section className="settings-panel">
      <div className="panel-heading compact">
        <div>
          <p className="eyebrow">Your Settings</p>
          <h2>Delivery</h2>
        </div>
        <ShieldCheck size={22} />
      </div>
      <form className="settings-form" onSubmit={onSubmit}>
        <label>
          <span>Delivery provider</span>
          <select
            value={provider}
            onChange={(event) => onFormChange("notification_provider", event.target.value)}
          >
            <option value="telegram">Telegram</option>
            <option value="apprise">Apprise</option>
          </select>
        </label>
        {provider === "telegram" ? (
          <>
            <label>
              <span>Bot token</span>
              <input
                value={form.telegram_bot_token}
                onChange={(event) => onFormChange("telegram_bot_token", event.target.value)}
                autoComplete="off"
                placeholder={savedHint}
              />
            </label>
            <label>
              <span>Chat id</span>
              <input
                value={form.telegram_chat_id}
                onChange={(event) => onFormChange("telegram_chat_id", event.target.value)}
                autoComplete="off"
                placeholder="123456789"
              />
            </label>
          </>
        ) : (
          <label>
            <span>Apprise URLs</span>
            <textarea
              value={form.apprise_urls}
              onChange={(event) => onFormChange("apprise_urls", event.target.value)}
              autoComplete="off"
              placeholder={appriseHint}
            />
          </label>
        )}
        <div className="form-divider">
          <SlidersHorizontal size={16} />
          <span>Learning cadence</span>
        </div>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={Boolean(form.learning_enabled)}
            onChange={(event) => onFormChange("learning_enabled", event.target.checked)}
          />
          <span>Daily learning enabled</span>
        </label>
        <div className="settings-subgrid">
          <label>
            <span>Review words</span>
            <input
              type="number"
              min="0"
              max="12"
              value={form.daily_review_words}
              onChange={(event) => onFormChange("daily_review_words", event.target.value)}
            />
          </label>
          <label>
            <span>Blank prompts</span>
            <input
              type="number"
              min="0"
              max="3"
              value={form.daily_cloze_words}
              onChange={(event) => onFormChange("daily_cloze_words", event.target.value)}
            />
          </label>
          <label>
            <span>100% after</span>
            <input
              type="number"
              min="1"
              max="30"
              value={form.mastery_encounters}
              onChange={(event) => onFormChange("mastery_encounters", event.target.value)}
            />
          </label>
        </div>
        <div className="language-reminder-editor">
          <div className="form-divider compact-divider">
            <span>Reminder languages and levels</span>
          </div>
          <div className="language-choice-grid">
            {languageRows.map((language) => {
              const checked = selectedLanguages.includes(language.code);
              return (
                <label className={`language-choice${checked ? " is-selected" : ""}`} key={language.code}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => updateLanguages(language.code, event.target.checked)}
                  />
                  <span>
                    <strong>{language.code}</strong>
                    {language.name}
                  </span>
                </label>
              );
            })}
          </div>
          <div className="language-level-grid">
            {selectedLanguageRows.map(({ language, skill }) => {
              const activeLevel =
                form.language_levels?.[language.code] ||
                skill?.level?.level_code ||
                "B1";
              const activeBand =
                skill?.frequency_bands?.find((band) => band.level_code === activeLevel) ||
                skill?.frequency_band;
              return (
                <label className="language-level-row" key={language.code}>
                  <span>
                    {language.name || language.code}
                    <small>{bandLabel(activeBand)}</small>
                  </span>
                  <select
                    value={activeLevel}
                    onChange={(event) => updateLanguageLevel(language.code, event.target.value)}
                  >
                    {levelRows.map((level) => (
                      <option key={level.code} value={level.code}>
                        {level.code} - {level.name}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
        </div>
        <label>
          <span>Review intervals</span>
          <input
            value={form.review_intervals}
            onChange={(event) => onFormChange("review_intervals", event.target.value)}
            autoComplete="off"
            placeholder="1,3,7,14,30,60,120"
          />
        </label>
        <button type="submit" className="primary-button" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          <span>{saving ? "Saving" : "Save Settings"}</span>
        </button>
      </form>
      <p className="settings-note">
        {configured
          ? "Delivery is configured. Leaving secret fields blank keeps the saved destination."
          : "Choose a provider and save its destination before sending reminders."}
      </p>
    </section>
  );
}

export function IdentityPanel({ profile, identityHeaders }) {
  return (
    <section className="identity-panel">
      <div>
        <p className="eyebrow">Gateway Identity</p>
        <h2>{profile?.name || profile?.email || "Signed in user"}</h2>
      </div>
      <div className="identity-grid">
        <span>Email</span>
        <strong>{profile?.email || "Not provided"}</strong>
        <span>Subject</span>
        <strong>{profile?.gateway_sub || "Not provided"}</strong>
        {identityHeaders.map(([key, value]) => (
          <span className="identity-header" key={key}>
            <span>{key}</span>
            <strong>{value}</strong>
          </span>
        ))}
      </div>
    </section>
  );
}
