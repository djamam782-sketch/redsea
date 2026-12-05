const store = {
  get(k)    { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  del(k)    { try { localStorage.removeItem(k); } catch {} }
};
const K = { token: "resto.token", role: "resto.role", email: "resto.email", name: "resto.name" };

const session = {
  token: () => store.get(K.token),
  role:  () => store.get(K.role),
  email: () => store.get(K.email),
  name:  () => store.get(K.name),
  save(token, role, email, name) {
    store.set(K.token, token);
    store.set(K.role, role || "USER");
    store.set(K.email, email || "");
    store.set(K.name, name || "");
  },
  clear() { [K.token, K.role, K.email, K.name].forEach(k => store.del(k)); }
};

// Adresse de l'API : la même que la page quand le site est servi par FastAPI (/app/),
// sinon CONFIG.defaultApi (js/config.js).
store.del("resto.api");   // ancienne adresse enregistrée par l'ancien champ, devenue inutile
const apiBase = () => {
  const servedByApi = location.protocol.startsWith("http") && (location.port === "8000" || location.pathname.startsWith("/app"));
  return servedByApi ? location.origin : CONFIG.defaultApi;
};
