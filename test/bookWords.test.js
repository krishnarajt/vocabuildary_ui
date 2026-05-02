import assert from "node:assert/strict";
import test from "node:test";

import {
  filterWordEntries,
  formatBookStatus,
  inferBookContentType,
  sortWordEntries,
  wordMapToEntries,
} from "../lib/bookWords.js";

test("wordMapToEntries normalizes counts", () => {
  assert.deepEqual(wordMapToEntries({ apple: 2, pear: "3", zero: 0 }), [
    { word: "apple", count: 2 },
    { word: "pear", count: 3 },
    { word: "zero", count: 0 },
  ]);
});

test("sortWordEntries sorts by count descending with word tie-breaker", () => {
  const entries = [
    { word: "zebra", count: 2 },
    { word: "apple", count: 5 },
    { word: "about", count: 5 },
  ];

  assert.deepEqual(sortWordEntries(entries, "count", "desc"), [
    { word: "about", count: 5 },
    { word: "apple", count: 5 },
    { word: "zebra", count: 2 },
  ]);
});

test("filterWordEntries uses a case-insensitive substring", () => {
  assert.deepEqual(
    filterWordEntries(
      [
        { word: "House", count: 4 },
        { word: "mouse", count: 1 },
      ],
      "OUSE"
    ),
    [
      { word: "House", count: 4 },
      { word: "mouse", count: 1 },
    ]
  );
});

test("book helpers format status and infer MIME type", () => {
  assert.equal(formatBookStatus("upload_pending"), "Upload Pending");
  assert.equal(inferBookContentType("book.epub"), "application/epub+zip");
  assert.equal(inferBookContentType("book.pdf", "application/pdf"), "application/pdf");
});
