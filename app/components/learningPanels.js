"use client";

import {
  BookOpen,
  CalendarDays,
  ListChecks,
  Loader2,
  Percent,
  RefreshCw,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";
import { formatDay, wordTitle } from "@/lib/uiHelpers";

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

export function LearningPlanPanel({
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

export function ProgressPanel({ items, loading, error, onReset, resettingWordId }) {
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

export function LearntWordsPanel({ items, loading, error, onReset, resettingWordId }) {
  return (
    <section className="learnt-panel" id="learnt">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Learnt words</p>
          <h2>Words You Know</h2>
        </div>
        <BookOpen size={22} />
      </div>

      {loading ? (
        <div className="timeline-empty">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading learnt words</span>
        </div>
      ) : error ? (
        <div className="timeline-empty is-error">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : items.length ? (
        <div className="learnt-list">
          {items.map((item) => {
            const percent = Math.max(0, Math.min(100, Number(item.progress_percent || 0)));
            const resetting = resettingWordId === item.word_id;
            return (
              <article className="learnt-card" key={item.word_id}>
                <div className="learnt-title">
                  <h3>{item.word}</h3>
                  <strong>{percent}%</strong>
                </div>
                <p>{item.meaning || "No meaning saved yet."}</p>
                <div className="learnt-meta">
                  <span>{Number(item.encounter_count || 0)} encounters</span>
                  <span>Last {formatDay(item.last_seen_on)}</span>
                  {item.mastered_at ? <span>Mastered</span> : null}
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
          <span>No learnt words yet.</span>
        </div>
      )}
    </section>
  );
}
