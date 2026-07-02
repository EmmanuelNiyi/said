/*
  api.js
  Thin fetch wrapper every module calls into. Handles the base URL,
  Django's CSRF header requirement, JWT Authorization header,
  JSON encode/decode, and turns non-2xx responses into thrown
  errors with a consistent shape.
*/

const Api = (() => {
  function getCsrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  async function request(
    path,
    {
      method = "GET",
      body,
      headers = {},
      signal,
    } = {}
  ) {
    const url = path.startsWith("http")
      ? path
      : `${AppConfig.API_BASE}${path}`;

    const finalHeaders = {
      Accept: "application/json",
      ...headers,
    };

    // Attach JWT access token if available
    const token = AppStorage.get(AppConfig.STORAGE_KEYS.ACCESS_TOKEN);

    if (token) {
      finalHeaders["Authorization"] = `Bearer ${token}`;
    }

    // Attach CSRF token for state-changing requests
    const csrfToken = getCsrfToken();

    if (
      csrfToken &&
      !["GET", "HEAD", "OPTIONS"].includes(method)
    ) {
      finalHeaders["X-CSRFToken"] = csrfToken;
    }

    let payload = body;

    if (body && !(body instanceof FormData)) {
      finalHeaders["Content-Type"] = "application/json";
      payload = JSON.stringify(body);
    }

    const response = await fetch(url, {
      method,
      headers: finalHeaders,
      body: payload,
      credentials: "same-origin",
      signal,
    });

    const contentType = response.headers.get("content-type") || "";

    const data = contentType.includes("application/json")
      ? await response.json().catch(() => null)
      : await response.text();

    if (!response.ok) {
      const error = new Error(
        (data && data.detail) ||
        (data && data.message) ||
        `Request failed (${response.status})`
      );

      error.status = response.status;
      error.data = data;

      throw error;
    }

    return data;
  }

  return {
    request,

    get: (path, opts) =>
      request(path, {
        ...opts,
        method: "GET",
      }),

    post: (path, body, opts) =>
      request(path, {
        ...opts,
        method: "POST",
        body,
      }),

    patch: (path, body, opts) =>
      request(path, {
        ...opts,
        method: "PATCH",
        body,
      }),

    put: (path, body, opts) =>
      request(path, {
        ...opts,
        method: "PUT",
        body,
      }),

    delete: (path, opts) =>
      request(path, {
        ...opts,
        method: "DELETE",
      }),
  };
})();