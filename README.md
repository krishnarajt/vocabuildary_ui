# Vocabuildary UI

Standalone Next.js control surface for Vocabuildary.

## Local Development

```bash
npm install
npm run dev
```

The app talks to API Get Away directly with browser credentials. By default it
targets:

```text
https://api-get-away.krishnarajthadesar.in/api/vocabuildary
```

Override these in Vercel or locally when needed:

```bash
NEXT_PUBLIC_AUTH_API_BASE_URL=https://api-get-away.krishnarajthadesar.in
NEXT_PUBLIC_VOCABUILDARY_API_BASE_URL=https://api-get-away.krishnarajthadesar.in/api/vocabuildary
```

The gateway must allow this frontend origin in `allowedOrigins`; the frontend
uses `/auth/login`, `/auth/logout`, `/whoami/me`, and
clean service URLs like `/api/vocabuildary/me` and `/api/vocabuildary/books`
with `credentials: include`.

The Books panel uses the Vocabuildary API to create a presigned upload URL,
uploads PDF/EPUB/MOBI files directly to object storage, then asks the backend
to process the source file into a word-count JSON map.
