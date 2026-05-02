import assert from "node:assert/strict";
import test from "node:test";

import { buildVocabuildaryApiUrl } from "../lib/vocabuildaryApi.js";

test("vocabuildary API URLs do not duplicate the internal api prefix", () => {
  assert.equal(
    buildVocabuildaryApiUrl("/api/me"),
    "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/me"
  );
  assert.equal(
    buildVocabuildaryApiUrl("/books/1/process"),
    "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/books/1/process"
  );
});
