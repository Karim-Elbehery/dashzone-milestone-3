const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

function failure(message, status) {
  return { ok: false, code: -1, message, data: null, status };
}

// Calls the backend and ALWAYS returns {ok, code, message, data, status}.
// It never throws, so pages can simply check result.ok.
export async function apiFetch(path, { method = "GET", body } = {}) {
  const hasBody = body !== undefined;
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include", // send and receive the session cookie
      headers: hasBody ? { "Content-Type": "application/json" } : undefined,
      body: hasBody ? JSON.stringify(body) : undefined,
    });
  } catch {
    return failure(
      "Cannot reach the server. Make sure the backend is running, then try again.",
      0,
    );
  }

  // FastAPI's own validation error (not our envelope)
  if (response.status === 422) {
    return failure(
      "Some of the information is not valid. Please check the form and try again.",
      422,
    );
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  // Normal case: the backend's envelope (also covers 401, 403 and 500)
  if (json && typeof json.ok === "boolean") {
    return { ...json, status: response.status };
  }
  return failure("Something went wrong. Please try again.", response.status);
}
