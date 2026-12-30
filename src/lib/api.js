const TOKEN_ENDPOINT = "/api/auth/token";

export class ApiError extends Error {
  constructor(message, { status = 0, code, cause } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    // Machine-readable error code from the API body (e.g.
    // "BOOKING_ALREADY_PAID"), when the endpoint sends one.
    if (code) this.code = code;
    if (cause) this.cause = cause;
  }
}

// NEXT_PUBLIC_API_URL may or may not already carry the `/api` prefix, so the
// base is reduced to the API origin here. Request paths always spell out
// `/api/...`, which keeps the final URL correct either way.
function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new ApiError(
      "API base URL is not configured. Set NEXT_PUBLIC_API_URL."
    );
  }
  return baseUrl.replace(/\/+$/, "").replace(/\/api$/, "");
}

export async function getJwt() {
  let response;
  try {
    response = await fetch(TOKEN_ENDPOINT, { credentials: "include" });
  } catch (cause) {
    throw new ApiError("Could not reach the auth server to get a token.", {
      cause,
    });
  }

  if (response.status === 401 || response.status === 403) {
    throw new ApiError(
      "Not signed in or session expired. Please sign in again.",
      { status: response.status }
    );
  }
  if (!response.ok) {
    throw new ApiError(
      `Failed to get a token (HTTP ${response.status}).`,
      { status: response.status }
    );
  }

  let data;
  try {
    data = await response.json();
  } catch (cause) {
    throw new ApiError("Auth server returned an invalid token response.", {
      cause,
    });
  }

  if (!data?.token) {
    throw new ApiError("Auth server response did not contain a token.");
  }
  return data.token;
}

function buildHeaders(options) {
  const headers = { ...(options.headers || {}) };
  const { body } = options;
  const isForm =
    typeof FormData !== "undefined" && body instanceof FormData;
  if (
    body !== undefined &&
    body !== null &&
    typeof body === "object" &&
    !isForm &&
    typeof body !== "string"
  ) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
  }
  return headers;
}

function serializeBody(body) {
  if (
    body !== undefined &&
    body !== null &&
    typeof body === "object" &&
    !(typeof FormData !== "undefined" && body instanceof FormData) &&
    typeof body !== "string"
  ) {
    return JSON.stringify(body);
  }
  return body;
}

function buildUrl(baseUrl, path) {
  return `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

async function requestJson(url, options = {}) {
  const { headers, body, ...rest } = options;

  let response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: buildHeaders({ headers, body }),
      body: serializeBody(body),
    });
  } catch (cause) {
    throw new ApiError("Network error: could not reach the API.", { cause });
  }

  if (response.status === 401) {
    throw new ApiError(
      "Unauthorized: token is missing, invalid, or expired.",
      { status: 401 }
    );
  }

  if (!response.ok) {
    let message = "";
    let code;
    try {
      const errorBody = await response.json();
      message = errorBody?.message || "";
      code =
        typeof errorBody?.code === "string" && errorBody.code
          ? errorBody.code
          : undefined;
    } catch {
      message = "";
    }
    throw new ApiError(
      message || `Request failed (HTTP ${response.status}).`,
      { status: response.status, code }
    );
  }

  if (response.status === 204) {
    return null;
  }

  try {
    return await response.json();
  } catch (cause) {
    throw new ApiError("The API returned an invalid JSON response.", {
      status: response.status,
      cause,
    });
  }
}

// Authenticated request. Attaches the session JWT, so it is only used for
// protected endpoints that require a signed-in user.
export async function apiFetch(path, options = {}) {
  const url = buildUrl(getApiBaseUrl(), path);
  const token = await getJwt();

  return requestJson(url, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
}

// Public request. Sends no JWT and no session cookie, so endpoints that are
// open to guests (e.g. GET /api/services) work without signing in.
export async function apiPublicFetch(path, options = {}) {
  const url = buildUrl(getApiBaseUrl(), path);
  return requestJson(url, options);
}

export default apiFetch;
