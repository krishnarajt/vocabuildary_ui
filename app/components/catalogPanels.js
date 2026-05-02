"use client";

import {
  Database,
  Download,
  Globe2,
  Languages,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Timer,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { formatDate, formatNumber } from "@/lib/uiHelpers";

export function DictionaryImportsPanel({
  stats,
  runs,
  loading,
  error,
  starting,
  insertMissing,
  onInsertMissingChange,
  onRefresh,
  onStartFrequency,
  onStartKaikkiChunk,
}) {
  const chunks = Array.from({ length: 10 }, (_, index) => index + 1);

  return (
    <section className="imports-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Dictionary</p>
          <h2>Imports</h2>
        </div>
        <button
          type="button"
          className="icon-button small-icon"
          onClick={onRefresh}
          disabled={loading}
          title="Refresh imports"
          aria-label="Refresh imports"
        >
          <RefreshCw className={loading ? "animate-spin" : ""} size={17} />
        </button>
      </div>

      <div className="dictionary-stats">
        <span>
          <small>Words</small>
          <strong>{formatNumber(stats?.total_words)}</strong>
        </span>
        <span>
          <small>Frequency</small>
          <strong>{formatNumber(stats?.frequency_ranked_words)}</strong>
        </span>
        <span>
          <small>Definitions</small>
          <strong>{formatNumber(stats?.defined_words)}</strong>
        </span>
        <span>
          <small>Max rank</small>
          <strong>{stats?.max_frequency_rank ? formatNumber(stats.max_frequency_rank) : "None"}</strong>
        </span>
      </div>

      {error ? (
        <div className="timeline-empty is-error compact-empty">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="import-actions">
        <button
          type="button"
          className="primary-button"
          onClick={onStartFrequency}
          disabled={Boolean(starting)}
        >
          {starting === "wordfreq" ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <Database size={18} />
          )}
          <span>WordFreq Full</span>
        </button>
        <label className="toggle-row compact-toggle">
          <input
            type="checkbox"
            checked={insertMissing}
            onChange={(event) => onInsertMissingChange(event.target.checked)}
          />
          <span>Insert missing Kaikki words</span>
        </label>
      </div>

      <div className="chunk-grid">
        {chunks.map((chunk) => {
          const from = (chunk - 1) * 10;
          const to = chunk * 10;
          const running = starting === `kaikki-${chunk}`;
          return (
            <button
              type="button"
              className="chunk-button"
              key={chunk}
              onClick={() => onStartKaikkiChunk(chunk)}
              disabled={Boolean(starting)}
            >
              {running ? <Loader2 className="animate-spin" size={16} /> : <Download size={16} />}
              <span>{from}-{to}%</span>
            </button>
          );
        })}
      </div>

      <div className="run-list">
        {loading && !runs.length ? (
          <div className="timeline-empty compact-empty">
            <Loader2 className="animate-spin" size={20} />
            <span>Loading imports</span>
          </div>
        ) : runs.length ? (
          runs.slice(0, 8).map((run) => {
            const active = ["queued", "running"].includes(run.status);
            return (
              <article className="run-row" key={run.id}>
                <div className="run-main">
                  <strong>{run.source === "wordfreq" ? "WordFreq" : "Kaikki"}</strong>
                  <span>
                    {run.chunk_index ? `Chunk ${run.chunk_index}/${run.chunk_count}` : "Full import"}
                  </span>
                </div>
                <div className="run-meter">
                  <span>
                    {run.status}
                    {active ? ` ${Number(run.progress_percent || 0).toFixed(1)}%` : ""}
                  </span>
                  <div className="run-track">
                    <div
                      className="run-fill"
                      style={{ width: `${Math.max(0, Math.min(100, run.progress_percent || 0))}%` }}
                    />
                  </div>
                </div>
                <div className="run-counts">
                  <span>+{formatNumber(run.inserted_items)}</span>
                  <span>~{formatNumber(run.updated_items)}</span>
                  <span>x{formatNumber(run.skipped_items)}</span>
                </div>
              </article>
            );
          })
        ) : (
          <div className="timeline-empty compact-empty">
            <Database size={20} />
            <span>No import runs yet.</span>
          </div>
        )}
      </div>
    </section>
  );
}

export function LanguagesPanel({
  languages,
  loading,
  error,
  form,
  saving,
  onFormChange,
  onSubmit,
}) {
  return (
    <section className="languages-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Languages</p>
          <h2>Catalog</h2>
        </div>
        <Languages size={22} />
      </div>

      <form className="language-form" onSubmit={onSubmit}>
        <label>
          <span>Code</span>
          <input
            value={form.code}
            onChange={(event) => onFormChange("code", event.target.value)}
            placeholder="es"
            autoComplete="off"
          />
        </label>
        <label>
          <span>Name</span>
          <input
            value={form.name}
            onChange={(event) => onFormChange("name", event.target.value)}
            placeholder="Spanish"
            autoComplete="off"
          />
        </label>
        <label>
          <span>Native</span>
          <input
            value={form.native_name}
            onChange={(event) => onFormChange("native_name", event.target.value)}
            placeholder="Español"
            autoComplete="off"
          />
        </label>
        <button type="submit" className="primary-button compact-button" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" size={17} /> : <Plus size={17} />}
          <span>Add</span>
        </button>
      </form>

      {error ? (
        <div className="timeline-empty is-error compact-empty">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : loading ? (
        <div className="timeline-empty compact-empty">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading languages</span>
        </div>
      ) : (
        <div className="language-list">
          {languages.map((language) => (
            <article className="language-row" key={language.code}>
              <span className="language-code">{language.code}</span>
              <div>
                <strong>{language.name}</strong>
                <small>{language.native_name || "No native name saved"}</small>
              </div>
              <div className="language-counts">
                <span>{formatNumber(language.word_count)} words</span>
                <span>{formatNumber(language.frequency_count)} ranked</span>
                <span>{formatNumber(language.book_count)} books</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function WordCatalogPanel({
  languages,
  words,
  total,
  query,
  language,
  loading,
  error,
  onQueryChange,
  onLanguageChange,
  onSearch,
  onLoadMore,
}) {
  return (
    <section className="word-catalog-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">All Available Words</p>
          <h2>Words</h2>
        </div>
        <Globe2 size={22} />
      </div>

      <form className="catalog-toolbar" onSubmit={onSearch}>
        <label className="search-field">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search words, meanings, parts of speech"
          />
        </label>
        <select value={language} onChange={(event) => onLanguageChange(event.target.value)}>
          <option value="">All languages</option>
          {languages.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name} ({item.code})
            </option>
          ))}
        </select>
        <button type="submit" className="primary-button compact-button" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={17} /> : <Search size={17} />}
          <span>Search</span>
        </button>
      </form>

      {error ? (
        <div className="timeline-empty is-error compact-empty">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="catalog-summary">
        <span>{formatNumber(total)} matching words</span>
      </div>

      <div className="catalog-word-list">
        {loading && !words.length ? (
          <div className="timeline-empty compact-empty">
            <Loader2 className="animate-spin" size={20} />
            <span>Loading words</span>
          </div>
        ) : words.length ? (
          words.map((word) => (
            <article className="catalog-word-card" key={word.id}>
              <div className="catalog-word-title">
                <h3>{word.word}</h3>
                <span>{word.language_code}</span>
              </div>
              <p>{word.meaning || "No saved meaning yet."}</p>
              {word.example ? <blockquote>{word.example}</blockquote> : null}
              <dl>
                <div>
                  <dt>Part of speech</dt>
                  <dd>{word.part_of_speech || "Unknown"}</dd>
                </div>
                <div>
                  <dt>Pronunciation</dt>
                  <dd>{word.pronunciation || "Not saved"}</dd>
                </div>
                <div>
                  <dt>Frequency rank</dt>
                  <dd>{word.frequency_rank ? formatNumber(word.frequency_rank) : "Unranked"}</dd>
                </div>
                <div>
                  <dt>Frequency score</dt>
                  <dd>{word.frequency_score ?? "None"}</dd>
                </div>
                <div>
                  <dt>Zipf</dt>
                  <dd>{word.zipf_frequency ?? "None"}</dd>
                </div>
                <div>
                  <dt>Origin</dt>
                  <dd>{word.origin_language || "Not saved"}</dd>
                </div>
                <div>
                  <dt>Register</dt>
                  <dd>{word.register || "Neutral"}</dd>
                </div>
                <div>
                  <dt>Difficulty</dt>
                  <dd>{word.difficulty_level ?? "None"}</dd>
                </div>
                <div>
                  <dt>Sources</dt>
                  <dd>
                    {[word.frequency_source, word.definition_source].filter(Boolean).join(" / ") ||
                      "Book or manual"}
                  </dd>
                </div>
                <div>
                  <dt>Frequency updated</dt>
                  <dd>{word.frequency_updated_at ? formatDate(word.frequency_updated_at) : "Never"}</dd>
                </div>
                <div>
                  <dt>Definition updated</dt>
                  <dd>{word.definition_updated_at ? formatDate(word.definition_updated_at) : "Never"}</dd>
                </div>
                <div>
                  <dt>Books</dt>
                  <dd>{formatNumber(word.book_count)}</dd>
                </div>
              </dl>
              {word.etymology ? <p className="catalog-etymology">{word.etymology}</p> : null}
            </article>
          ))
        ) : (
          <div className="timeline-empty compact-empty">
            <Sparkles size={20} />
            <span>No words match this search.</span>
          </div>
        )}
      </div>

      {words.length < total ? (
        <button type="button" className="primary-button load-more-button" onClick={onLoadMore}>
          <span>Load More</span>
        </button>
      ) : null}
    </section>
  );
}

export function ReminderSlotsPanel({
  slots,
  loading,
  saving,
  error,
  onAdd,
  onRemove,
  onChange,
  onSave,
}) {
  return (
    <section className="reminder-slots-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Throughout The Day</p>
          <h2>Reminder Times</h2>
        </div>
        <Timer size={22} />
      </div>

      {error ? (
        <div className="timeline-empty is-error compact-empty">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : null}

      <form className="slot-table" onSubmit={onSave}>
        <div className="slot-heading">
          <span>Enabled</span>
          <span>Time</span>
          <span>Label</span>
          <span>Timezone</span>
          <span />
        </div>
        {loading ? (
          <div className="timeline-empty compact-empty">
            <Loader2 className="animate-spin" size={20} />
            <span>Loading reminder times</span>
          </div>
        ) : slots.length ? (
          slots.map((slot, index) => (
            <div className="slot-row" key={slot.id || `new-${index}`}>
              <label className="slot-check">
                <input
                  type="checkbox"
                  checked={Boolean(slot.enabled)}
                  onChange={(event) => onChange(index, "enabled", event.target.checked)}
                />
              </label>
              <input
                type="time"
                value={slot.time_of_day}
                onChange={(event) => onChange(index, "time_of_day", event.target.value)}
                required
              />
              <input
                value={slot.label || ""}
                onChange={(event) => onChange(index, "label", event.target.value)}
                placeholder="Morning review"
              />
              <input
                value={slot.timezone || "Asia/Kolkata"}
                onChange={(event) => onChange(index, "timezone", event.target.value)}
                placeholder="Asia/Kolkata"
              />
              <button
                type="button"
                className="icon-button small-icon"
                onClick={() => onRemove(index)}
                title="Remove reminder"
                aria-label="Remove reminder"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))
        ) : (
          <div className="timeline-empty compact-empty">
            <Timer size={20} />
            <span>No reminder times configured.</span>
          </div>
        )}

        <div className="slot-actions">
          <button type="button" className="icon-button small-icon" onClick={onAdd} title="Add reminder">
            <Plus size={18} />
          </button>
          <button type="submit" className="primary-button compact-button" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" size={17} /> : <Save size={17} />}
            <span>{saving ? "Saving" : "Save Times"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
