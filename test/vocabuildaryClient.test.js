import assert from "node:assert/strict";
import test from "node:test";

import {
  generateLanguageQuiz,
  getImports,
  scoreLanguageQuiz,
  searchWords,
  updateBook,
  updateLanguageSkill,
  uploadBookFile,
} from "../lib/vocabuildaryClient.js";

function mockJsonFetch(handler) {
  const originalFetch = globalThis.fetch;
  const calls = [];

  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    const response = await handler(String(url), options);
    return {
      ok: response?.ok ?? true,
      status: response?.status ?? 200,
      json: async () => response?.json ?? { ok: true },
    };
  };

  return {
    calls,
    restore: () => {
      globalThis.fetch = originalFetch;
    },
  };
}

test("vocabuildary client builds query URLs through the base API helper", async () => {
  const fetchMock = mockJsonFetch(() => ({ json: { items: [] } }));

  try {
    await getImports({ languageCode: "fr", limit: 5 });
    await searchWords({ query: "tea time", languageCode: "en", limit: 7, offset: 14 });

    assert.equal(
      fetchMock.calls[0].url,
      "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/imports?language_code=fr&limit=5"
    );
    assert.equal(
      fetchMock.calls[1].url,
      "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/words?limit=7&offset=14&query=tea+time&language_code=en"
    );
  } finally {
    fetchMock.restore();
  }
});

test("vocabuildary client sends JSON mutation payloads", async () => {
  const fetchMock = mockJsonFetch(() => ({ json: { book: { id: 42 } } }));

  try {
    await updateBook(42, { learning_enabled: true });
    await updateLanguageSkill("pt-br", { level_code: "B2" });
    await scoreLanguageQuiz("pt-br", { answers: [{ question_id: 1, selected_option_index: 0 }] });
    await generateLanguageQuiz("pt-br");

    assert.equal(
      fetchMock.calls[0].url,
      "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/books/42"
    );
    assert.equal(fetchMock.calls[0].options.method, "PUT");
    assert.equal(fetchMock.calls[0].options.body, JSON.stringify({ learning_enabled: true }));
    assert.equal(fetchMock.calls[0].options.headers["Content-Type"], "application/json");
    assert.equal(
      fetchMock.calls[1].url,
      "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/language-skills/pt-br"
    );
    assert.equal(fetchMock.calls[1].options.method, "PUT");
    assert.equal(
      fetchMock.calls[2].url,
      "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/language-skills/pt-br/quiz/score"
    );
    assert.equal(fetchMock.calls[2].options.method, "POST");
    assert.equal(
      fetchMock.calls[3].url,
      "https://api-get-away.krishnarajthadesar.in/api/vocabuildary/language-skills/pt-br/quiz/generate"
    );
    assert.equal(fetchMock.calls[3].options.method, "POST");
  } finally {
    fetchMock.restore();
  }
});

test("uploadBookFile uses the presigned upload instructions", async () => {
  const file = new Blob(["sample"]);
  const fetchMock = mockJsonFetch(() => ({ json: {} }));

  try {
    await uploadBookFile(
      {
        url: "https://uploads.example/books/one",
        method: "PUT",
        headers: { "x-upload": "1" },
      },
      file
    );

    assert.equal(fetchMock.calls[0].url, "https://uploads.example/books/one");
    assert.equal(fetchMock.calls[0].options.method, "PUT");
    assert.deepEqual(fetchMock.calls[0].options.headers, { "x-upload": "1" });
    assert.equal(fetchMock.calls[0].options.body, file);
  } finally {
    fetchMock.restore();
  }
});
