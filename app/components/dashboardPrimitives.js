"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  KeyRound,
  Loader2,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { formatDate, formatDay } from "@/lib/uiHelpers";

export function StatusPill({ status }) {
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

export function Stat({ icon: Icon, label, value, tone = "leaf" }) {
  return (
    <section className="stat-tile">
      <span className={`stat-icon is-${tone}`}>
        <Icon size={18} strokeWidth={2.2} />
      </span>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
    </section>
  );
}

export function DashboardNav({ items, activeHref }) {
  return (
    <div className="nav-bookrail">
      <nav className="dashboard-nav" aria-label="Dashboard sections">
        {items.map((item) => {
          const active = item.href === activeHref;
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
              {item.icon ? <item.icon size={16} /> : null}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function TodayWordHero({
  plan,
  loading,
  error,
  configured,
  sending,
  refreshing,
  onSendTest,
  onRefresh,
}) {
  const word = plan?.new_word;
  const meaning = word?.meaning || "Meaning will appear once today's plan is ready.";
  const example = word?.example || "";
  const detailChips = [
    word?.part_of_speech,
    word?.pronunciation,
    word?.difficulty_level ? `Level ${word.difficulty_level}` : "",
    word?.frequency_rank ? `Rank ${word.frequency_rank}` : "",
  ].filter(Boolean);

  return (
    <section className="today-hero" id="today">
      <div className="today-word-stage">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="today-word-core"
        >
          <p className="eyebrow">Today</p>
          <h2>{loading ? "Loading" : word?.word || "No word yet"}</h2>
          <span>{formatDay(plan?.session?.date)}</span>
        </motion.div>
        <aside className="meaning-orbit orbit-meaning">
          <strong>Meaning</strong>
          <p>{meaning}</p>
        </aside>
        <aside className="meaning-orbit orbit-example">
          <strong>Example</strong>
          <p>{example || "No example saved yet."}</p>
        </aside>
        <aside className="meaning-orbit orbit-details">
          <strong>Details</strong>
          <div>
            {detailChips.length ? (
              detailChips.map((chip) => <span key={chip}>{chip}</span>)
            ) : (
              <span>Fresh pick</span>
            )}
          </div>
        </aside>
      </div>

      <div className="today-hero-footer">
        <div>
          <p className={error ? "hero-error" : "hero-note"}>
            {error || (plan?.session?.sent_at ? "Sent today" : "Ready for preview")}
          </p>
        </div>
        <div className="hero-actions">
          <button
            type="button"
            className="primary-button"
            onClick={onSendTest}
            disabled={sending || !configured}
            title="Send test notification"
          >
            {sending ? <Loader2 className="animate-spin" size={19} /> : <Sparkles size={19} />}
            <span>{sending ? "Sending" : "Send Test"}</span>
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onRefresh}
            disabled={refreshing || loading}
            title="Refresh"
            aria-label="Refresh"
          >
            <RefreshCw className={refreshing ? "animate-spin" : ""} size={20} />
          </button>
          <Link className="scroll-button" href="/learnt">
            <ArrowRight size={18} />
            <span>Learnt</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function LoginScreen({ loading, onLogin, status }) {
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
            Sign in through API Get Away to configure your notification destination and
            manage your daily vocabulary reminders.
          </p>
          <button type="button" className="primary-button login-button" onClick={onLogin}>
            {loading ? <Loader2 className="animate-spin" size={19} /> : <KeyRound size={19} />}
            <span>{loading ? "Opening" : "Sign In With Authentik"}</span>
          </button>
          {status.kind === "error" ? <p className="login-error">{status.text}</p> : null}
        </motion.div>
      </section>
    </main>
  );
}

export function ReminderList({ items, loading, error }) {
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

export function NotificationHistoryPanel({
  items,
  days,
  loading,
  error,
  onDaysChange,
  onRefresh,
}) {
  return (
    <section className="history-panel" id="notifications">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Past notifications</p>
          <h2>Notification History</h2>
        </div>
        <form className="history-controls" onSubmit={onRefresh}>
          <label>
            <span>Days</span>
            <input
              type="number"
              min="1"
              max="365"
              value={days}
              onChange={(event) => onDaysChange(event.target.value)}
            />
          </label>
          <button
            type="submit"
            className="icon-button small-icon"
            disabled={loading}
            title="Refresh history"
            aria-label="Refresh history"
          >
            {loading ? <Loader2 className="animate-spin" size={17} /> : <RefreshCw size={17} />}
          </button>
        </form>
      </div>

      {loading ? (
        <div className="timeline-empty">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading history</span>
        </div>
      ) : error ? (
        <div className="timeline-empty is-error">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : items.length ? (
        <div className="history-list">
          {items.map((item, index) => (
            <article className="history-card" key={`${item.word}-${item.reminded_at}-${index}`}>
              <div className="history-main">
                <span className="history-index">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{item.word}</h3>
                  <p>{item.meaning || "No meaning saved yet."}</p>
                </div>
              </div>
              <time dateTime={item.reminded_at}>
                <Clock size={15} />
                {formatDate(item.reminded_at)}
              </time>
            </article>
          ))}
        </div>
      ) : (
        <div className="timeline-empty">
          <CalendarDays size={20} />
          <span>No notifications in this window.</span>
        </div>
      )}
    </section>
  );
}
