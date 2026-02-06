const API_URL = import.meta.env.VITE_API_URL;
const API_URL_1 = import.meta.env.VITE_API_URL_1;
const API_URL_2 = import.meta.env.VITE_API_URL_2;
const API_URL_3 = import.meta.env.VITE_API_URL_3;
const REFRESH_PATH = "/refresh";

const apiMap = {
  default: API_URL,
  api1: API_URL_1,
  api2: API_URL_2,
  api3: API_URL_3,
};

let refreshInFlight = null;
let markedExpiredOnce = false;
let unauthEventFired = false;

const notifyUnauthenticated = () => {
  if (unauthEventFired) return;
  unauthEventFired = true;
  window.dispatchEvent(new CustomEvent("auth:unauthenticated"));
};

const getToken = () => localStorage.getItem("token") || "";
const setToken = (t) => localStorage.setItem("token", t);

const getCsrfToken = () =>
  document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";

const getHeaders = (type = "json", useCsrf = false) => {
  const headers = {
    Authorization: `Bearer ${getToken()}`,
    Accept: "application/json",
  };
  if (type === "json") headers["Content-Type"] = "application/json";
  if (type === "form") delete headers["Content-Type"];
  if (useCsrf) headers["X-CSRF-TOKEN"] = getCsrfToken();
  return headers;
};

const parseResponse = async (response) => {
  const text = await response.text();
  const isHtml = text.startsWith("<!DOCTYPE html>") || text.includes("<html");

  if (isHtml) {
    return {
      status: false,
      code: response.status || 500,
      message: "Respuesta HTML (posible timeout/proxy/error)",
      raw: text,
    };
  }

  if (response.status >= 500) {
    return {
      status: false,
      code: response.status,
      message: "Error del servidor",
      raw: text,
    };
  }

  try {
    const json = JSON.parse(text);

    if (json?.status === false) {
      if (json?.code === 401) {
        return {
          status: false,
          code: 401,
          message: json?.message || "Unauthenticated",
          errors: json?.errors || [],
        };
      }

      return {
        status: false,
        code: json?.code ?? response.status,
        message: json?.message || "Error desconocido",
        errors: json?.errors || [],
      };
    }

    return json;
  } catch {
    return {
      status: false,
      code: response.status,
      message: "Respuesta inválida (no JSON)",
      raw: text,
    };
  }
};

const refreshToken = async () => {
  const res = await fetch(`${API_URL}${REFRESH_PATH}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
      Accept: "application/json",
    },
  });

  const txt = await res.text();
  let data;
  try {
    data = JSON.parse(txt);
  } catch {
    throw new Error("Refresh no devolvió JSON");
  }

  if (data?.status === false || res.status === 401) {
    throw new Error(data?.message || "No se pudo refrescar el token");
  }

  const newToken = data?.data?.token ?? data?.token;
  if (!newToken) throw new Error("No se recibió token nuevo");

  setToken(newToken);
  return newToken;
};

const getRefreshedToken = async () => {
  if (!refreshInFlight) {
    refreshInFlight = refreshToken().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
};

const markSession = async (reason) => {
  const token = localStorage.getItem("token");
  const url = `${API_URL}/close-session`;
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const body = { reason };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  try {
    await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {}
};

const buildUrl = (base, endpoint, params) => {
  const url = `${base}${endpoint}`;
  if (!params) return url;
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) usp.append(k, String(v));
  });
  const qs = usp.toString();
  return qs ? `${url}?${qs}` : url;
};

const fetchRequest = async (
  method,
  endpoint,
  { body = null, type = "json", useCsrf = false, raw = false } = {},
  apiKey = "default"
) => {
  try {
    const doFetch = async () => {
      const headers = getHeaders(type, useCsrf);
      const config = { method, headers };
      if (body && !(body instanceof FormData)) config.body = JSON.stringify(body);
      else if (body instanceof FormData) config.body = body;
      return fetch(`${apiMap[apiKey] || API_URL}${endpoint}`, config);
    };

    let response = await doFetch();

    if (raw) {
      const text = await response.text();
      try {
        const data = JSON.parse(text);
        return Array.isArray(data) ? data : [];
      } catch {
        return [];
      }
    }

    if (response.status === 401) {
      try {
        await getRefreshedToken();
        response = await doFetch();
      } catch {
        if (!markedExpiredOnce) {
          markedExpiredOnce = true;
          markSession("expiration");
        }
        notifyUnauthenticated();
        return await parseResponse(response);
      }
    }

    let parsed = await parseResponse(response);

    if (parsed?.code === 401 && response.status !== 401) {
      try {
        await getRefreshedToken();
        const retry = await doFetch();
        parsed = await parseResponse(retry);
      } catch {
        if (!markedExpiredOnce) {
          markedExpiredOnce = true;
          markSession("expiration");
        }
        notifyUnauthenticated();
      }
    }

    return parsed;
  } catch {
    return {
      status: false,
      code: 500,
      message: "No se pudo conectar con el servidor",
    };
  }
};

const getBlob = async (endpoint, { params = {}, accept } = {}, apiKey = "default") => {
  const base = apiMap[apiKey] || API_URL;
  const url = buildUrl(base, endpoint, params);
  const headers = getHeaders("form", false);
  headers["Accept"] =
    accept || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

  const doFetch = async () => fetch(url, { method: "GET", headers });

  let res = await doFetch();

  if (res.status === 401) {
    try {
      await getRefreshedToken();
      res = await doFetch();
    } catch {
      if (!markedExpiredOnce) {
        markedExpiredOnce = true;
        markSession("expiration");
      }
      notifyUnauthenticated();
      return { expired: true };
    }
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { status: false, code: res.status, message: text || "Error de descarga" };
  }

  const blob = await res.blob();
  const headersMap = Object.fromEntries(res.headers.entries());
  return { ok: true, status: res.status, headers: headersMap, data: blob };
};

const postBlob = async (endpoint, body, { accept } = {}, apiKey = "default") => {
  const base = apiMap[apiKey] || API_URL;
  const url = `${base}${endpoint}`;
  const headers = getHeaders("json", false);
  headers["Accept"] = accept || "application/pdf";

  const doFetch = async () =>
    fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

  let res = await doFetch();

  if (res.status === 401) {
    try {
      await getRefreshedToken();
      res = await doFetch();
    } catch {
      if (!markedExpiredOnce) {
        markedExpiredOnce = true;
        markSession("expiration");
      }
      notifyUnauthenticated();
      return { expired: true };
    }
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { status: false, code: res.status, message: text || "Error de descarga" };
  }

  const blob = await res.blob();
  const headersMap = Object.fromEntries(res.headers.entries());
  return { ok: true, status: res.status, headers: headersMap, data: blob };
};

const apiService = {
  getCsrfToken,
  get: (endpoint, apiKey = "default") => fetchRequest("GET", endpoint, {}, apiKey),
  getRaw: (endpoint, apiKey = "default") => fetchRequest("GET", endpoint, { raw: true }, apiKey),
  post: (endpoint, body, apiKey = "default") => fetchRequest("POST", endpoint, { body }, apiKey),
  put: (endpoint, body, apiKey = "default") =>
    fetchRequest("PUT", endpoint, { body, useCsrf: true }, apiKey),
  patch: (endpoint, body, apiKey = "default") =>
    fetchRequest("PATCH", endpoint, { body, useCsrf: true }, apiKey),
  delete: (endpoint, apiKey = "default") => fetchRequest("DELETE", endpoint, {}, apiKey),
  request: (method, endpoint, body = null, apiKey = "default") =>
    fetchRequest(method, endpoint, { body }, apiKey),
  postForm: async (endpoint, formData) => {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${getToken()}`,
        },
        body: formData.toString(),
      });
      return await response.text();
    } catch (err) {
      return { status: false, message: err.message };
    }
  },
  postMultipart: (endpoint, formData, apiKey = "default") =>
    fetchRequest("POST", endpoint, { body: formData, type: "form" }, apiKey),
  __markSession: markSession,
  getBlob: (endpoint, opts, apiKey = "default") => getBlob(endpoint, opts, apiKey),
  postBlob: (endpoint, body, opts = {}, apiKey = "default") => postBlob(endpoint, body, opts, apiKey),
};

export default apiService;
