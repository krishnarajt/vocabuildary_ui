const DEFAULT_AUTH_BASE_URL = "https://api-get-away.krishnarajthadesar.in";
const DEFAULT_VOCABUILDARY_API_BASE_URL =
  "https://api-get-away.krishnarajthadesar.in/api/vocabuildary";

export const AUTH_API_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_API_BASE_URL || DEFAULT_AUTH_BASE_URL;

export const VOCABUILDARY_API_BASE_URL =
  normalizeServiceBaseUrl(
    process.env.NEXT_PUBLIC_VOCABUILDARY_API_BASE_URL ||
      DEFAULT_VOCABUILDARY_API_BASE_URL
  );

export const LOCAL_DEV_AUTH_ENABLED = isEnabled(process.env.NEXT_PUBLIC_LOCAL_DEV_AUTH_ENABLED);

export const LOCAL_DEV_USER = {
  sub: process.env.NEXT_PUBLIC_LOCAL_DEV_USER_SUB || "local-dev-user",
  email: process.env.NEXT_PUBLIC_LOCAL_DEV_USER_EMAIL || "local@vocabuildary.dev",
  name: process.env.NEXT_PUBLIC_LOCAL_DEV_USER_NAME || "Local Vocabuildary",
};

function isEnabled(value) {
  return ["1", "true", "yes", "on"].includes(String(value || "").trim().toLowerCase());
}

function normalizeServiceBaseUrl(baseUrl) {
  return baseUrl.replace(/\/+$/, "").replace(/\/api$/i, "");
}

function normalizeServicePath(path) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath.replace(/^\/api(?=\/|$)/i, "") || "/";
}

function joinUrl(baseUrl, path) {
  const cleanBase = baseUrl.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
}

export function buildVocabuildaryApiUrl(path) {
  return joinUrl(VOCABUILDARY_API_BASE_URL, normalizeServicePath(path));
}

async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || data.message || "Request failed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export function buildLoginUrl(frontendOrigin, nextPath = "/") {
  const safeNext = nextPath && nextPath.startsWith("/") ? nextPath : "/";
  const url = new URL(joinUrl(AUTH_API_BASE_URL, "/auth/login"));
  url.searchParams.set("frontend_host", frontendOrigin);
  url.searchParams.set("next", safeNext);
  return url.toString();
}

export async function fetchGatewayUser() {
  const response = await fetch(joinUrl(AUTH_API_BASE_URL, "/whoami/me"), {
    credentials: "include",
  });
  return readJson(response);
}

export async function logoutGatewayUser() {
  await fetch(joinUrl(AUTH_API_BASE_URL, "/auth/logout"), {
    method: "POST",
    credentials: "include",
  });
}

export async function vocabuildaryApi(path, options = {}) {
  const response = await fetch(buildVocabuildaryApiUrl(path), {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  return readJson(response);
}
