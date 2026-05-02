"use client";

import { motion } from "framer-motion";
import {
  ArrowDownUp,
  BookOpen,
  Eye,
  FileText,
  Loader2,
  Play,
  Search,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { formatBookStatus } from "@/lib/bookWords";
import { formatFileSize } from "@/lib/uiHelpers";

export function BookLibrary({
  books,
  loading,
  error,
  onAdd,
  onProcess,
  onView,
  onToggleLearning,
  processingBookId,
  viewingBookId,
  togglingBookId,
}) {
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
                  <span>{book.language_code || "en"}</span>
                  <span>{book.source?.file_extension?.toUpperCase() || "BOOK"}</span>
                  <span>{formatFileSize(book.source?.file_size)}</span>
                </div>
                <div className="book-actions">
                  <label className="book-learning-toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(book.learning_enabled)}
                      disabled={togglingBookId === book.id}
                      onChange={(event) => onToggleLearning(book, event.target.checked)}
                    />
                    <span>Learning</span>
                  </label>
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

export function AddBookModal({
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
          <div className="book-form-grid">
            <label>
              <span>Language code</span>
              <input
                value={form.language_code}
                onChange={(event) => onFormChange("language_code", event.target.value)}
                autoComplete="off"
                placeholder="en"
              />
            </label>
            <label className="toggle-row">
              <input
                type="checkbox"
                checked={Boolean(form.learning_enabled)}
                onChange={(event) => onFormChange("learning_enabled", event.target.checked)}
              />
              <span>Teach from this book</span>
            </label>
          </div>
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

export function WordsModal({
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
                    <th>Rank</th>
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
                    <th>Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((entry) => (
                    <tr key={entry.word}>
                      <td>{entry.rank || ""}</td>
                      <td>{entry.word}</td>
                      <td>{entry.count.toLocaleString()}</td>
                      <td>{entry.meaning || "No saved meaning"}</td>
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
