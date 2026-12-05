/* =========================================================
   Client API
   ========================================================= */
class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function api(method, path, { query, body, auth = true } = {}) {
  const token = session.token();
  const url = new URL(apiBase() + path);
  if (query) Object.entries(query).forEach(([k, v]) => url.searchParams.set(k, v));
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  let res;
  try {
    res = await fetch(url, { method, headers, signal: ctrl.signal, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (e) {
    throw new ApiError(0, e.name === "AbortError" ? "Le serveur répond lentement. Réessayez dans quelques secondes." : `Impossible de joindre le serveur (${apiBase()}). Il est arrêté, ou main.py n'autorise pas cette page (CORS). Ouvrez plutôt ${apiBase()}/app/`);
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let data = null;
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }

  if (!res.ok) {
    if (res.status === 401 && token) { session.clear(); renderNav(); }
    const detail = data && typeof data === "object" ? data.detail : null;
    const msg = frDetail(detail) || (res.status === 400 && typeof detail === "string"
      ? detail
      : (ERROR_MESSAGES[res.status] || "Une erreur est survenue. Réessayez."));
    throw new ApiError(res.status, msg);
  }
  return data;
}
