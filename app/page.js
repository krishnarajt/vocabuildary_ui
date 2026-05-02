"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownUp,
  BellRing,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileText,
  KeyRound,
  ListChecks,
  Loader2,
  LogOut,
  Percent,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  TriangleAlert,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  filterWordEntries,
  formatBookStatus,
  inferBookContentType,
  sortWordEntries,
  wordMapToEntries,
} from "@/lib/bookWords";
import {
  buildLoginUrl,
  fetchGatewayUser,
  logoutGatewayUser,
  vocabuildaryApi,
} from "@/lib/vocabuildaryApi";

function formatDate(value) {
  if (!value) return "No timestamp";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function displayName(user) {
  return user?.name || user?.email || user?.sub || "Signed in";
}

function formatFileSize(value) {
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

function formatDay(value) {
  if (!value) return "Not scheduled";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function wordTitle(word) {
  return word?.word || "None";
}

const emptyBookForm = {
  title: "",
  isbn: "",
  author: "",
  language: "",
  notes: "",
};

const defaultSettingsForm = {
  telegram_bot_token: "",
  telegram_chat_id: "",
  learning_enabled: true,
  target_language_code: "en",
  daily_review_words: "3",
  daily_cloze_words: "1",
  mastery_encounters: "8",
  review_intervals: "1,3,7,14,30,60,120",
};

const emptyPlanEditor = {
  cloze_word_id: "",
  context_word_ids: [],
};

function settingsFormFromUser(user, current = {}) {
  const learning = user?.learning || {};
  return {
    ...defaultSettingsForm,
    telegram_bot_token: "",
    telegram_chat_id: current.telegram_chat_id || user?.telegram?.chat_id || "",
    learning_enabled: learning.enabled ?? true,
    target_language_code: learning.target_language_code || "en",
    daily_review_words: String(learning.daily_review_words ?? 3),
    daily_cloze_words: String(learning.daily_cloze_words ?? 1),
    mastery_encounters: String(learning.mastery_encounters ?? 8),
    review_intervals: (learning.review_intervals || [1, 3, 7, 14, 30, 60, 120]).join(","),
  };
}

function planEditorFromPlan(plan) {
  return {
    cloze_word_id: plan?.cloze_word?.id ? String(plan.cloze_word.id) : "",
    context_word_ids: (plan?.context_words || [])
      .map((word) => Number(word.id))
      .filter(Boolean),
  };
}

function StatusPill({ status }) {
  const isError = status.kind === "error";
  const isSuccess = status.kind === "success";
  const Icon = isError ? TriangleAlert : isSuccess ? CheckCircle2 : Radio;

  return (
    <div className={`status-pill ${isError ? "is-error" : ""}`}>
      <Icon size={16} />
      <span>{status.text}</span>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone = "leaf" }) {
  const toneClass =
    tone === "maize"
      ? "bg-maize/10 text-[#8a5b00]"
      : tone === "clay"
        ? "bg-clay/10 text-clay"
        : "bg-leaf/10 text-leaf";

  return (
    <section className="stat-tile">
      <span className={`stat-icon ${toneClass}`}>
        <Icon size={18} strokeWidth={2.2} />
      </span>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
    </section>
  );
}

function LoginScreen({ loading, onLogin, status }) {
  return (
    <main className="min-h-screen overflow-hidden">
      <div className="paper-grain" />
      <section className="login-shell">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="login-panel"
        >
          <div className="hero-mark">
            <ShieldCheck size={20} />
          </div>
          <p className="eyebrow">Authentik protected</p>
          <h1>Vocabuildary</h1>
          <p className="login-copy">
            Sign in through API Get Away to configure your Telegram destination and
            manage your daily vocabulary reminders.
          </p>
          <button type="button" className="primary-button login-button" onClick={onLogin}>
            {loading ? <Loader2 className="animate-spin" size={19} /> : <KeyRound size={19} />}
            <span>{loading ? "Checking Session" : "Sign In With Authentik"}</span>
          </button>
          {status.kind === "error" ? <p className="login-error">{status.text}</p> : null}
        </motion.div>
      </section>
    </main>
  );
}

function ReminderList({ items, loading, error }) {
  if (loading) {
    return (
      <div className="timeline-empty">
        <Loader2 className="animate-spin" size={20} />
        <span>Loading reminder history</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="timeline-empty is-error">
        <TriangleAlert size={20} />
        <span>{error}</span>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="timeline-empty">
        <Sparkles size={20} />
        <span>No reminders have been sent yet.</span>
      </div>
    );
  }

  return (
    <ol className="timeline-list">
      {items.map((item, index) => (
        <motion.li
          key={`${item.word}-${item.reminded_at}-${index}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.04 }}
          className="timeline-row"
        >
          <span className="timeline-index">{String(index + 1).padStart(2, "0")}</span>
          <span className="timeline-word">{item.word}</span>
          <time className="timeline-time" dateTime={item.reminded_at}>
            {formatDate(item.reminded_at)}
          </time>
        </motion.li>
      ))}
    </ol>
  );
}

function BookLibrary({ books, loading, error, onAdd, onProcess, onView, processingBookId, viewingBookId }) {
  return (
    <section className="books-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Library</p>
          <h2>Books</h2>
        </div>
        <button type="button" className="primary-button compact-button" onClick={onAdd}>
          <BookOpen size={18} />
          <span>Add Book</span>
        </button>
      </div>

      {loading ? (
        <div className="timeline-empty">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading books</span>
        </div>
      ) : error ? (
        <div className="timeline-empty is-error">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : books.length ? (
        <div className="book-list">
          {books.map((book) => {
            const canProcess = ["uploaded", "failed", "processed"].includes(book.status);
            const canView = book.status === "processed";
            const processing = processingBookId === book.id;
            const viewing = viewingBookId === book.id;
            return (
              <article className="book-row" key={book.id}>
                <div className="book-main">
                  <span className="book-icon">
                    <FileText size={18} />
                  </span>
                  <div>
                    <h3>{book.name}</h3>
                    <p>
                      {formatBookStatus(book.status)}
                      {book.processed?.unique_words
                        ? ` - ${book.processed.unique_words.toLocaleString()} words`
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="book-meta">
                  <span>{book.source?.file_extension?.toUpperCase() || "BOOK"}</span>
                  <span>{formatFileSize(book.source?.file_size)}</span>
                </div>
                <div className="book-actions">
                  <button
                    type="button"
                    className="icon-button small-icon"
                    onClick={() => onProcess(book)}
                    disabled={!canProcess || processing}
                    title="Process book"
                    aria-label="Process book"
                  >
                    {processing ? <Loader2 className="animate-spin" size={17} /> : <Play size={17} />}
                  </button>
                  <button
                    type="button"
                    className="icon-button small-icon"
                    onClick={() => onView(book)}
                    disabled={!canView || viewing}
                    title="View processed words"
                    aria-label="View processed words"
                  >
                    {viewing ? <Loader2 className="animate-spin" size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="timeline-empty">
          <BookOpen size={20} />
          <span>No books uploaded yet.</span>
        </div>
      )}
    </section>
  );
}

function PlanWordCard({ label, word, emptyText = "No word selected" }) {
  return (
    <article className="plan-word-card">
      <p>{label}</p>
      {word ? (
        <>
          <h3>{word.word}</h3>
          <span>{word.meaning || "No meaning saved yet."}</span>
        </>
      ) : (
        <span>{emptyText}</span>
      )}
    </article>
  );
}

function LearningPlanPanel({
  plan,
  loading,
  error,
  progressItems,
  editor,
  saving,
  rebuilding,
  onClozeChange,
  onContextToggle,
  onSave,
  onRebuild,
}) {
  const sent = Boolean(plan?.session?.sent_at);
  const clozeId = Number(editor.cloze_word_id || 0);
  const eligibleMap = new Map();
  progressItems
    .filter(
      (item) =>
        Number(item.encounter_count || 0) > 0 &&
        item.status !== "reset" &&
        Number(item.word_id) !== Number(plan?.new_word?.id)
    )
    .forEach((item) => eligibleMap.set(Number(item.word_id), item));
  (plan?.review_words || []).forEach((word) => {
    const wordId = Number(word.id);
    if (wordId && wordId !== Number(plan?.new_word?.id) && !eligibleMap.has(wordId)) {
      eligibleMap.set(wordId, {
        word_id: wordId,
        word: word.word,
        progress_percent: 0,
        encounter_count: 1,
      });
    }
  });
  const eligibleWords = Array.from(eligibleMap.values());

  return (
    <section className="learning-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Today</p>
          <h2>Learning Plan</h2>
        </div>
        <div className="plan-heading-meta">
          <span>
            <CalendarDays size={16} />
            {formatDay(plan?.session?.date)}
          </span>
          <strong className={sent ? "is-sent" : ""}>{sent ? "Sent" : "Editable"}</strong>
        </div>
      </div>

      {loading ? (
        <div className="timeline-empty">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading plan</span>
        </div>
      ) : error ? (
        <div className="timeline-empty is-error">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : !plan ? (
        <div className="timeline-empty">
          <Target size={20} />
          <span>No plan is available yet.</span>
        </div>
      ) : (
        <>
          <div className="plan-overview">
            <PlanWordCard label="New word" word={plan.new_word} />
            <PlanWordCard
              label="Fill-in blank"
              word={plan.cloze_word}
              emptyText="No blank prompt today"
            />
          </div>

          <div className="context-strip">
            <p>
              <ListChecks size={16} />
              Context reminders
            </p>
            <div className="word-chip-list">
              {(plan.context_words || []).length ? (
                plan.context_words.map((word) => (
                  <span className="word-chip" key={word.id}>
                    {word.word}
                  </span>
                ))
              ) : (
                <span className="muted-chip">No context reminders selected</span>
              )}
            </div>
          </div>

          {plan.previous_cloze ? (
            <div className="answer-reveal">
              <p>Previous blank answer</p>
              <strong>{plan.previous_cloze.answer}</strong>
              <span>{plan.previous_cloze.prompt}</span>
            </div>
          ) : null}

          {plan.cloze_prompt ? (
            <div className="answer-reveal">
              <p>Saved blank prompt</p>
              <strong>{plan.cloze_answer || wordTitle(plan.cloze_word)}</strong>
              <span>{plan.cloze_prompt}</span>
            </div>
          ) : null}

          <form className="plan-editor" onSubmit={onSave}>
            <div className="plan-editor-title">
              <SlidersHorizontal size={17} />
              <span>Edit reminder slots</span>
            </div>
            <label>
              <span>Blank word</span>
              <select
                value={editor.cloze_word_id}
                onChange={(event) => onClozeChange(event.target.value)}
                disabled={sent || saving || !eligibleWords.length}
              >
                <option value="">No blank prompt</option>
                {eligibleWords.map((item) => (
                  <option key={item.word_id} value={item.word_id}>
                    {item.word}
                  </option>
                ))}
              </select>
            </label>

            <fieldset className="context-picker" disabled={sent || saving || !eligibleWords.length}>
              <legend>Context words</legend>
              <div className="context-options">
                {eligibleWords.length ? (
                  eligibleWords.map((item) => {
                    const wordId = Number(item.word_id);
                    const checked = editor.context_word_ids.includes(wordId);
                    const isCloze = wordId === clozeId;
                    return (
                      <label className="check-row" key={item.word_id}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={isCloze}
                          onChange={(event) => onContextToggle(wordId, event.target.checked)}
                        />
                        <span>
                          <strong>{item.word}</strong>
                          <small>{item.progress_percent || 0}% learned</small>
                        </span>
                      </label>
                    );
                  })
                ) : (
                  <p className="settings-note">Learned words will appear here after reminders send.</p>
                )}
              </div>
            </fieldset>

            <div className="plan-actions">
              <button type="submit" className="primary-button compact-button" disabled={sent || saving}>
                {saving ? <Loader2 className="animate-spin" size={17} /> : <Save size={17} />}
                <span>{saving ? "Saving" : "Save Plan"}</span>
              </button>
              <button
                type="button"
                className="icon-button small-icon"
                onClick={onRebuild}
                disabled={sent || rebuilding}
                title="Rebuild today's plan"
                aria-label="Rebuild today's plan"
              >
                {rebuilding ? <Loader2 className="animate-spin" size={17} /> : <RefreshCw size={17} />}
              </button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}

function ProgressPanel({ items, loading, error, onReset, resettingWordId }) {
  return (
    <section className="progress-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Per word</p>
          <h2>Progress</h2>
        </div>
        <Percent size={22} />
      </div>

      {loading ? (
        <div className="timeline-empty">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading progress</span>
        </div>
      ) : error ? (
        <div className="timeline-empty is-error">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : items.length ? (
        <div className="progress-list">
          {items.map((item) => {
            const percent = Math.max(0, Math.min(100, Number(item.progress_percent || 0)));
            const resetting = resettingWordId === item.word_id;
            return (
              <article className="progress-card" key={item.word_id}>
                <div className="progress-main">
                  <h3>{item.word}</h3>
                  <p>{item.meaning || "No meaning saved yet."}</p>
                </div>
                <div className="progress-meter">
                  <strong>{percent}%</strong>
                  <span className="progress-track">
                    <span className="progress-fill" style={{ width: `${percent}%` }} />
                  </span>
                </div>
                <div className="progress-facts">
                  <span>{Number(item.encounter_count || 0)} encounters</span>
                  <span>Next {formatDay(item.next_due_on)}</span>
                </div>
                <button
                  type="button"
                  className="icon-button small-icon"
                  onClick={() => onReset(item.word_id)}
                  disabled={resetting}
                  title="Reset progress"
                  aria-label={`Reset ${item.word}`}
                >
                  {resetting ? <Loader2 className="animate-spin" size={17} /> : <RotateCcw size={17} />}
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="timeline-empty">
          <Sparkles size={20} />
          <span>No word progress yet.</span>
        </div>
      )}
    </section>
  );
}

function AddBookModal({
  open,
  form,
  file,
  submitting,
  onClose,
  onFileChange,
  onFormChange,
  onSubmit,
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation">
      <motion.section
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-book-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">New source</p>
            <h2 id="add-book-title">Add Book</h2>
          </div>
          <button type="button" className="icon-button small-icon" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        <form className="book-form" onSubmit={onSubmit}>
          <label>
            <span>Book name</span>
            <input
              value={form.title}
              onChange={(event) => onFormChange("title", event.target.value)}
              autoComplete="off"
            />
          </label>
          <div className="book-form-grid">
            <label>
              <span>ISBN</span>
              <input
                value={form.isbn}
                onChange={(event) => onFormChange("isbn", event.target.value)}
                autoComplete="off"
              />
            </label>
            <label>
              <span>Author</span>
              <input
                value={form.author}
                onChange={(event) => onFormChange("author", event.target.value)}
                autoComplete="off"
              />
            </label>
          </div>
          <label>
            <span>Language</span>
            <input
              value={form.language}
              onChange={(event) => onFormChange("language", event.target.value)}
              autoComplete="off"
            />
          </label>
          <label>
            <span>Document</span>
            <input accept=".pdf,.epub,.mobi" type="file" onChange={onFileChange} required />
          </label>
          {file ? (
            <p className="selected-file">
              <Upload size={16} />
              <span>{file.name}</span>
              <strong>{formatFileSize(file.size)}</strong>
            </p>
          ) : null}
          <button type="submit" className="primary-button" disabled={submitting || !file}>
            {submitting ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
            <span>{submitting ? "Uploading" : "Upload Book"}</span>
          </button>
        </form>
      </motion.section>
    </div>
  );
}

function WordsModal({
  viewer,
  rows,
  totalRows,
  onClose,
  onQueryChange,
  onSort,
  onLoadMore,
}) {
  if (!viewer.open) return null;

  return (
    <div className="modal-backdrop" role="presentation">
      <motion.section
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        className="modal-panel words-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="words-title"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">Processed Words</p>
            <h2 id="words-title">{viewer.book?.name || "Book"}</h2>
          </div>
          <button type="button" className="icon-button small-icon" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {viewer.loading ? (
          <div className="timeline-empty">
            <Loader2 className="animate-spin" size={20} />
            <span>Loading words</span>
          </div>
        ) : viewer.error ? (
          <div className="timeline-empty is-error">
            <TriangleAlert size={20} />
            <span>{viewer.error}</span>
          </div>
        ) : (
          <>
            <div className="word-toolbar">
              <label className="search-field">
                <Search size={17} />
                <input
                  value={viewer.query}
                  onChange={(event) => onQueryChange(event.target.value)}
                  placeholder="Search"
                />
              </label>
              <span>{totalRows.toLocaleString()} rows</span>
            </div>
            <div className="word-table-shell">
              <table className="word-table">
                <thead>
                  <tr>
                    <th>
                      <button type="button" onClick={() => onSort("word")}>
                        Word <ArrowDownUp size={14} />
                      </button>
                    </th>
                    <th>
                      <button type="button" onClick={() => onSort("count")}>
                        Count <ArrowDownUp size={14} />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((entry) => (
                    <tr key={entry.word}>
                      <td>{entry.word}</td>
                      <td>{entry.count.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length < totalRows ? (
              <button type="button" className="primary-button load-more-button" onClick={onLoadMore}>
                <span>Load More</span>
              </button>
            ) : null}
          </>
        )}
      </motion.section>
    </div>
  );
}

export default function Home() {
  const [authUser, setAuthUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [books, setBooks] = useState([]);
  const [learningPlan, setLearningPlan] = useState(null);
  const [progressItems, setProgressItems] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [booksLoading, setBooksLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);
  const [progressLoading, setProgressLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [rebuildingPlan, setRebuildingPlan] = useState(false);
  const [creatingBook, setCreatingBook] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookForm, setBookForm] = useState(emptyBookForm);
  const [bookFile, setBookFile] = useState(null);
  const [processingBookId, setProcessingBookId] = useState(null);
  const [viewingBookId, setViewingBookId] = useState(null);
  const [resettingWordId, setResettingWordId] = useState(null);
  const [error, setError] = useState("");
  const [booksError, setBooksError] = useState("");
  const [planError, setPlanError] = useState("");
  const [progressError, setProgressError] = useState("");
  const [status, setStatus] = useState({ kind: "idle", text: "Checking session" });
  const [form, setForm] = useState(defaultSettingsForm);
  const [planEditor, setPlanEditor] = useState(emptyPlanEditor);
  const [wordViewer, setWordViewer] = useState({
    open: false,
    book: null,
    entries: [],
    loading: false,
    error: "",
    query: "",
    sortKey: "count",
    sortDirection: "desc",
    visibleCount: 500,
  });

  const latest = reminders[0];

  const startLogin = useCallback(() => {
    const nextPath = `${window.location.pathname}${window.location.search || ""}` || "/";
    window.location.href = buildLoginUrl(window.location.origin, nextPath);
  }, []);

  const handleUnauthorized = useCallback((apiError) => {
    if (apiError?.status === 401) {
      setAuthUser(null);
      setProfile(null);
      setLearningPlan(null);
      setProgressItems([]);
      setStatus({ kind: "error", text: "Sign in required" });
      return true;
    }
    return false;
  }, []);

  const loadProfile = useCallback(async () => {
    const data = await vocabuildaryApi("/api/me");
    setProfile(data.user);
    setForm((current) => settingsFormFromUser(data.user, current));
    return data.user;
  }, []);

  const loadRecent = useCallback(async ({ quiet = false } = {}) => {
    if (quiet) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError("");

    try {
      const data = await vocabuildaryApi("/api/recent-reminders");
      setReminders(data.items || []);
      setStatus({ kind: "success", text: "Connected" });
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setError(loadError.message);
        setStatus({ kind: "error", text: "API unavailable" });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [handleUnauthorized]);

  const loadBooks = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setBooksLoading(true);
    setBooksError("");

    try {
      const data = await vocabuildaryApi("/api/books");
      setBooks(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setBooksError(loadError.message);
      }
    } finally {
      setBooksLoading(false);
    }
  }, [handleUnauthorized]);

  const loadLearningPlan = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setPlanLoading(true);
    setPlanError("");

    try {
      const data = await vocabuildaryApi("/api/learning-plan");
      setLearningPlan(data.plan || null);
      setPlanEditor(planEditorFromPlan(data.plan));
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setLearningPlan(null);
        setPlanEditor(emptyPlanEditor);
        setPlanError(loadError.message);
      }
    } finally {
      setPlanLoading(false);
    }
  }, [handleUnauthorized]);

  const loadProgress = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setProgressLoading(true);
    setProgressError("");

    try {
      const data = await vocabuildaryApi("/api/word-progress?limit=100");
      setProgressItems(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setProgressError(loadError.message);
      }
    } finally {
      setProgressLoading(false);
    }
  }, [handleUnauthorized]);

  const checkAuth = useCallback(async () => {
    setAuthLoading(true);
    try {
      const user = await fetchGatewayUser();
      setAuthUser(user);
      setStatus({ kind: "success", text: "Signed in" });
      await loadProfile();
      await loadLearningPlan();
      await Promise.all([loadRecent(), loadBooks(), loadProgress()]);
    } catch (authError) {
      setAuthUser(null);
      setProfile(null);
      setLearningPlan(null);
      setProgressItems([]);
      setStatus({
        kind: authError.status === 401 ? "idle" : "error",
        text: authError.status === 401 ? "Sign in required" : authError.message,
      });
    } finally {
      setAuthLoading(false);
      setLoading(false);
    }
  }, [loadBooks, loadLearningPlan, loadProfile, loadProgress, loadRecent]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const saveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus({ kind: "idle", text: "Saving settings" });

    const payload = {
      telegram_chat_id: form.telegram_chat_id.trim(),
      learning: {
        enabled: Boolean(form.learning_enabled),
        target_language_code: form.target_language_code.trim().toLowerCase(),
        daily_review_words: form.daily_review_words.trim(),
        daily_cloze_words: form.daily_cloze_words.trim(),
        mastery_encounters: form.mastery_encounters.trim(),
        review_intervals: form.review_intervals.trim(),
      },
    };
    if (form.telegram_bot_token.trim()) {
      payload.telegram_bot_token = form.telegram_bot_token.trim();
    }

    try {
      const data = await vocabuildaryApi("/api/settings", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setProfile(data.user);
      setForm(settingsFormFromUser(data.user));
      setStatus({ kind: "success", text: "Settings saved" });
      await Promise.all([loadLearningPlan({ quiet: true }), loadProgress({ quiet: true })]);
    } catch (saveError) {
      if (!handleUnauthorized(saveError)) {
        setStatus({ kind: "error", text: saveError.message });
      }
    } finally {
      setSaving(false);
    }
  };

  const sendTestNotification = async () => {
    setSending(true);
    setStatus({ kind: "idle", text: "Sending test notification" });

    try {
      const data = await vocabuildaryApi("/api/test-trigger", { method: "POST" });
      setStatus({
        kind: "success",
        text: data.message || "Test notification sent",
      });
    } catch (sendError) {
      if (!handleUnauthorized(sendError)) {
        setStatus({ kind: "error", text: sendError.message });
      }
    } finally {
      setSending(false);
      loadProfile().catch(() => {});
    }
  };

  const updatePlanCloze = (wordId) => {
    setPlanEditor((current) => ({
      ...current,
      cloze_word_id: wordId,
      context_word_ids: current.context_word_ids.filter((id) => String(id) !== String(wordId)),
    }));
  };

  const togglePlanContextWord = (wordId, checked) => {
    setPlanEditor((current) => {
      const withoutWord = current.context_word_ids.filter((id) => id !== wordId);
      return {
        ...current,
        context_word_ids: checked ? [...withoutWord, wordId].slice(0, 12) : withoutWord,
      };
    });
  };

  const saveLearningPlan = async (event) => {
    event.preventDefault();
    setSavingPlan(true);
    setStatus({ kind: "idle", text: "Saving learning plan" });

    try {
      const data = await vocabuildaryApi("/api/learning-plan", {
        method: "PUT",
        body: JSON.stringify({
          cloze_word_id: planEditor.cloze_word_id ? Number(planEditor.cloze_word_id) : null,
          context_word_ids: planEditor.context_word_ids,
        }),
      });
      setLearningPlan(data.plan || null);
      setPlanEditor(planEditorFromPlan(data.plan));
      setStatus({ kind: "success", text: "Learning plan saved" });
      await loadProgress({ quiet: true });
    } catch (planError) {
      if (!handleUnauthorized(planError)) {
        setStatus({ kind: "error", text: planError.message });
      }
    } finally {
      setSavingPlan(false);
    }
  };

  const rebuildLearningPlan = async () => {
    setRebuildingPlan(true);
    setStatus({ kind: "idle", text: "Rebuilding plan" });

    try {
      const data = await vocabuildaryApi("/api/learning-plan/rebuild", { method: "POST" });
      setLearningPlan(data.plan || null);
      setPlanEditor(planEditorFromPlan(data.plan));
      setStatus({ kind: "success", text: "Plan rebuilt" });
      await loadProgress({ quiet: true });
    } catch (planError) {
      if (!handleUnauthorized(planError)) {
        setStatus({ kind: "error", text: planError.message });
      }
    } finally {
      setRebuildingPlan(false);
    }
  };

  const resetProgress = async (wordId) => {
    setResettingWordId(wordId);
    setStatus({ kind: "idle", text: "Resetting word progress" });

    try {
      await vocabuildaryApi(`/api/word-progress/${wordId}/reset`, { method: "POST" });
      setStatus({ kind: "success", text: "Progress reset" });
      await Promise.all([loadProgress({ quiet: true }), loadLearningPlan({ quiet: true })]);
    } catch (resetError) {
      if (!handleUnauthorized(resetError)) {
        setStatus({ kind: "error", text: resetError.message });
      }
    } finally {
      setResettingWordId(null);
    }
  };

  const refreshDashboard = async () => {
    await Promise.all([
      loadProfile(),
      loadRecent({ quiet: true }),
      loadBooks({ quiet: true }),
      loadLearningPlan({ quiet: true }),
    ]);
    await loadProgress({ quiet: true });
  };

  const updateBookForm = (field, value) => {
    setBookForm((current) => ({ ...current, [field]: value }));
  };

  const closeBookModal = () => {
    if (creatingBook) return;
    setBookModalOpen(false);
    setBookForm(emptyBookForm);
    setBookFile(null);
  };

  const createBookUpload = async (event) => {
    event.preventDefault();
    if (!bookFile) return;

    setCreatingBook(true);
    setStatus({ kind: "idle", text: "Creating upload" });

    try {
      const payload = {
        ...bookForm,
        filename: bookFile.name,
        content_type: inferBookContentType(bookFile.name, bookFile.type),
        file_size: bookFile.size,
      };
      const created = await vocabuildaryApi("/api/books/uploads", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setStatus({ kind: "idle", text: "Uploading book" });
      const uploadResponse = await fetch(created.upload.url, {
        method: created.upload.method || "PUT",
        headers: created.upload.headers || {},
        body: bookFile,
      });
      if (!uploadResponse.ok) {
        throw new Error("Book upload failed.");
      }

      const completed = await vocabuildaryApi(
        `/api/books/${created.book.id}/upload-complete`,
        {
          method: "POST",
          body: JSON.stringify({ file_size: bookFile.size }),
        }
      );
      setBooks((current) => [
        completed.book,
        ...current.filter((item) => item.id !== completed.book.id),
      ]);
      setStatus({ kind: "success", text: "Book uploaded" });
      setBookModalOpen(false);
      setBookForm(emptyBookForm);
      setBookFile(null);
      loadBooks({ quiet: true }).catch(() => {});
    } catch (uploadError) {
      if (!handleUnauthorized(uploadError)) {
        setStatus({ kind: "error", text: uploadError.message });
      }
    } finally {
      setCreatingBook(false);
    }
  };

  const processUploadedBook = async (book) => {
    setProcessingBookId(book.id);
    setStatus({ kind: "idle", text: "Processing book" });
    try {
      const data = await vocabuildaryApi(`/api/books/${book.id}/process`, {
        method: "POST",
      });
      setBooks((current) =>
        current.map((item) => (item.id === data.book.id ? data.book : item))
      );
      setStatus({ kind: "success", text: "Book processed" });
    } catch (processError) {
      if (!handleUnauthorized(processError)) {
        setStatus({ kind: "error", text: processError.message });
        loadBooks({ quiet: true }).catch(() => {});
      }
    } finally {
      setProcessingBookId(null);
    }
  };

  const viewProcessedWords = async (book) => {
    setViewingBookId(book.id);
    setWordViewer({
      open: true,
      book,
      entries: [],
      loading: true,
      error: "",
      query: "",
      sortKey: "count",
      sortDirection: "desc",
      visibleCount: 500,
    });

    try {
      const data = await vocabuildaryApi(`/api/books/${book.id}/processed-words`);
      const response = await fetch(data.url);
      if (!response.ok) {
        throw new Error("Could not load processed words.");
      }
      const wordMap = await response.json();
      const entries = wordMapToEntries(wordMap);
      setWordViewer((current) => ({
        ...current,
        book: data.book || book,
        entries,
        loading: false,
      }));
    } catch (viewError) {
      if (!handleUnauthorized(viewError)) {
        setWordViewer((current) => ({
          ...current,
          loading: false,
          error: viewError.message,
        }));
      }
    } finally {
      setViewingBookId(null);
    }
  };

  const closeWordViewer = () => {
    setWordViewer((current) => ({ ...current, open: false }));
  };

  const updateWordQuery = (query) => {
    setWordViewer((current) => ({ ...current, query, visibleCount: 500 }));
  };

  const updateWordSort = (sortKey) => {
    setWordViewer((current) => ({
      ...current,
      sortKey,
      sortDirection:
        current.sortKey === sortKey && current.sortDirection === "desc" ? "asc" : "desc",
      visibleCount: 500,
    }));
  };

  const loadMoreWords = () => {
    setWordViewer((current) => ({
      ...current,
      visibleCount: current.visibleCount + 500,
    }));
  };

  const signOut = async () => {
    setStatus({ kind: "idle", text: "Signing out" });
    await logoutGatewayUser().catch(() => {});
    setAuthUser(null);
    setProfile(null);
    setReminders([]);
    setBooks([]);
    setLearningPlan(null);
    setProgressItems([]);
    setPlanEditor(emptyPlanEditor);
    setWordViewer((current) => ({ ...current, open: false, entries: [] }));
    setStatus({ kind: "idle", text: "Signed out" });
  };

  const stats = useMemo(
    () => [
      {
        icon: BellRing,
        label: "Telegram",
        value: profile?.telegram?.configured ? "Configured" : "Needs setup",
        tone: "leaf",
      },
      {
        icon: Target,
        label: "Today's word",
        value: learningPlan?.new_word?.word || "Waiting",
        tone: "maize",
      },
      {
        icon: Sparkles,
        label: "Latest sent",
        value: latest?.word || "Waiting",
        tone: "clay",
      },
      {
        icon: Percent,
        label: "Tracked words",
        value: progressItems.length ? progressItems.length.toLocaleString() : "None",
        tone: "leaf",
      },
    ],
    [latest, learningPlan, profile, progressItems.length]
  );

  const sortedWordRows = useMemo(() => {
    const filtered = filterWordEntries(wordViewer.entries, wordViewer.query);
    return sortWordEntries(filtered, wordViewer.sortKey, wordViewer.sortDirection);
  }, [wordViewer.entries, wordViewer.query, wordViewer.sortDirection, wordViewer.sortKey]);

  const visibleWordRows = sortedWordRows.slice(0, wordViewer.visibleCount);

  if (authLoading || !authUser) {
    return <LoginScreen loading={authLoading} onLogin={startLogin} status={status} />;
  }

  const configured = Boolean(profile?.telegram?.configured);
  const savedHint = profile?.telegram?.bot_token_hint
    ? `Saved token ${profile.telegram.bot_token_hint}`
    : "Paste your Telegram bot token";
  const identityHeaders = Object.entries(profile?.raw_identity_headers || {});

  return (
    <main className="min-h-screen overflow-hidden">
      <div className="paper-grain" />
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-5 py-6 sm:px-8 lg:px-10">
        <header className="app-header">
          <div>
            <p className="eyebrow">Telegram vocabulary relay</p>
            <h1>Vocabuildary</h1>
          </div>
          <div className="header-actions">
            <div className="user-chip">
              <UserRound size={16} />
              <span>{displayName(authUser)}</span>
            </div>
            <StatusPill status={status} />
            <button type="button" className="icon-button" onClick={signOut} title="Sign out">
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <section className="hero-panel">
          <div className="hero-copy">
            <div className="hero-mark">
              <Sparkles size={18} />
            </div>
            <p className="hero-kicker">Control Room</p>
            <h2>Keep the daily word ritual moving.</h2>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-button"
              onClick={sendTestNotification}
              disabled={sending || !configured}
              title="Send test notification"
            >
              {sending ? <Loader2 className="animate-spin" size={19} /> : <Send size={19} />}
              <span>{sending ? "Sending" : "Send Test"}</span>
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={refreshDashboard}
              disabled={refreshing || loading || planLoading || progressLoading}
              title="Refresh"
              aria-label="Refresh"
            >
              <RefreshCw className={refreshing ? "animate-spin" : ""} size={20} />
            </button>
          </div>
        </section>

        <section className="stats-grid" aria-label="Reminder summary">
          {stats.map((item) => (
            <Stat key={item.label} {...item} />
          ))}
        </section>

        <section className="learning-grid">
          <LearningPlanPanel
            plan={learningPlan}
            loading={planLoading}
            error={planError}
            progressItems={progressItems}
            editor={planEditor}
            saving={savingPlan}
            rebuilding={rebuildingPlan}
            onClozeChange={updatePlanCloze}
            onContextToggle={togglePlanContextWord}
            onSave={saveLearningPlan}
            onRebuild={rebuildLearningPlan}
          />
          <ProgressPanel
            items={progressItems}
            loading={progressLoading}
            error={progressError}
            onReset={resetProgress}
            resettingWordId={resettingWordId}
          />
        </section>

        <BookLibrary
          books={books}
          loading={booksLoading}
          error={booksError}
          onAdd={() => setBookModalOpen(true)}
          onProcess={processUploadedBook}
          onView={viewProcessedWords}
          processingBookId={processingBookId}
          viewingBookId={viewingBookId}
        />

        <section className="workspace-grid">
          <section className="settings-panel">
            <div className="panel-heading compact">
              <div>
                <p className="eyebrow">Your Settings</p>
                <h2>Delivery</h2>
              </div>
              <ShieldCheck size={22} />
            </div>
            <form className="settings-form" onSubmit={saveSettings}>
              <label>
                <span>Bot token</span>
                <input
                  value={form.telegram_bot_token}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      telegram_bot_token: event.target.value,
                    }))
                  }
                  autoComplete="off"
                  placeholder={savedHint}
                />
              </label>
              <label>
                <span>Chat id</span>
                <input
                  value={form.telegram_chat_id}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      telegram_chat_id: event.target.value,
                    }))
                  }
                  autoComplete="off"
                  placeholder="123456789"
                />
              </label>
              <div className="form-divider">
                <SlidersHorizontal size={16} />
                <span>Learning cadence</span>
              </div>
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={Boolean(form.learning_enabled)}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      learning_enabled: event.target.checked,
                    }))
                  }
                />
                <span>Daily learning enabled</span>
              </label>
              <div className="settings-subgrid">
                <label>
                  <span>Language</span>
                  <input
                    value={form.target_language_code}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        target_language_code: event.target.value,
                      }))
                    }
                    autoComplete="off"
                    placeholder="en"
                  />
                </label>
                <label>
                  <span>Review words</span>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    value={form.daily_review_words}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        daily_review_words: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  <span>Blank prompts</span>
                  <input
                    type="number"
                    min="0"
                    max="3"
                    value={form.daily_cloze_words}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        daily_cloze_words: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  <span>100% after</span>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={form.mastery_encounters}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        mastery_encounters: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>
              <label>
                <span>Review intervals</span>
                <input
                  value={form.review_intervals}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      review_intervals: event.target.value,
                    }))
                  }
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
                ? "Telegram is configured. Leaving the bot token blank keeps the saved token."
                : "Save a bot token and chat id before sending reminders."}
            </p>
          </section>

          <section className="timeline-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Newest first</p>
                <h2>Last 5 Reminded Words</h2>
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={status.text}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="panel-note"
                >
                  {status.text}
                </motion.span>
              </AnimatePresence>
            </div>
            <ReminderList items={reminders} loading={loading} error={error} />
          </section>
        </section>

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

        <AnimatePresence>
          {bookModalOpen ? (
            <AddBookModal
              open={bookModalOpen}
              form={bookForm}
              file={bookFile}
              submitting={creatingBook}
              onClose={closeBookModal}
              onFileChange={(event) => setBookFile(event.target.files?.[0] || null)}
              onFormChange={updateBookForm}
              onSubmit={createBookUpload}
            />
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {wordViewer.open ? (
            <WordsModal
              viewer={wordViewer}
              rows={visibleWordRows}
              totalRows={sortedWordRows.length}
              onClose={closeWordViewer}
              onQueryChange={updateWordQuery}
              onSort={updateWordSort}
              onLoadMore={loadMoreWords}
            />
          ) : null}
        </AnimatePresence>
      </section>
    </main>
  );
}
