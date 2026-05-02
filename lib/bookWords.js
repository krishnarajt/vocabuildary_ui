export function wordMapToEntries(wordMap) {
  if (!wordMap || typeof wordMap !== "object") return [];

  return Object.entries(wordMap)
    .map(([word, count]) => ({
      word,
      count: Number(count) || 0,
    }))
    .filter((entry) => entry.word && entry.count >= 0);
}

export function filterWordEntries(entries, query) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return entries;
  return entries.filter((entry) =>
    entry.word.toLocaleLowerCase().includes(normalizedQuery)
  );
}

export function sortWordEntries(entries, sortKey = "count", direction = "desc") {
  const multiplier = direction === "asc" ? 1 : -1;
  return [...entries].sort((left, right) => {
    if (sortKey === "word") {
      return left.word.localeCompare(right.word) * multiplier;
    }
    if (left.count === right.count) {
      return left.word.localeCompare(right.word);
    }
    return (left.count - right.count) * multiplier;
  });
}

export function formatBookStatus(status) {
  return String(status || "unknown")
    .split("_")
    .map((part) => part.charAt(0).toLocaleUpperCase() + part.slice(1))
    .join(" ");
}

export function inferBookContentType(filename, browserType = "") {
  if (browserType && browserType !== "application/octet-stream") return browserType;
  const extension = filename.split(".").pop()?.toLocaleLowerCase();
  if (extension === "pdf") return "application/pdf";
  if (extension === "epub") return "application/epub+zip";
  if (extension === "mobi") return "application/x-mobipocket-ebook";
  return "application/octet-stream";
}
