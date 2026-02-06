const ENC_PREFIX = "enc:v1:";

const te = new TextEncoder();
const td = new TextDecoder();

/* ---------------- helpers ---------------- */

const toB64 = (buf) => {
  const bytes = new Uint8Array(buf);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
};

const fromB64 = (b64) => {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
};

const getSecret = () => {
  const secret = import.meta.env.VITE_STORAGE_KEY;
  if (!secret) {
    throw new Error("VITE_STORAGE_KEY is missing in .env");
  }
  return secret;
};

const deriveKey = async () => {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    te.encode(getSecret()),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: te.encode("admerce-secure-storage"),
      iterations: 120000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
};

/* ---------------- crypto ---------------- */

const encrypt = async (text) => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey();
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    te.encode(text)
  );

  return `${ENC_PREFIX}${toB64(iv)}.${toB64(encrypted)}`;
};

const decrypt = async (payload) => {
  if (!payload.startsWith(ENC_PREFIX)) throw new Error("Not encrypted");

  const [ivB64, dataB64] = payload.replace(ENC_PREFIX, "").split(".");
  const iv = new Uint8Array(fromB64(ivB64));
  const key = await deriveKey();

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    fromB64(dataB64)
  );

  return td.decode(decrypted);
};

/* ---------------- generic ---------------- */

export const secureSetJson = async (key, value) => {
  const enc = await encrypt(JSON.stringify(value ?? {}));
  localStorage.setItem(key, enc);
};

export const secureGetJson = async (key, fallback = null) => {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;

  try {
    if (raw.startsWith(ENC_PREFIX)) {
      return JSON.parse(await decrypt(raw));
    }

    // migrate legacy plain JSON
    const parsed = JSON.parse(raw);
    await secureSetJson(key, parsed);
    return parsed;
  } catch {
    return fallback;
  }
};

export const secureMergeJson = async (key, patch) => {
  const current = (await secureGetJson(key, {})) || {};
  const merged = { ...current, ...(patch || {}) };
  await secureSetJson(key, merged);
  return merged;
};

export const secureRemove = (key) => localStorage.removeItem(key);

/* ---------------- user helpers ---------------- */

export const getEncryptedUser = () => secureGetJson("user", null);
export const setEncryptedUser = (u) => secureSetJson("user", u);
export const mergeEncryptedUser = (p) => secureMergeJson("user", p);

export const getEncryptedCurrentUser = () =>
  secureGetJson("current_user", {});
export const setEncryptedCurrentUser = (u) =>
  secureSetJson("current_user", u);
export const mergeEncryptedCurrentUser = (p) =>
  secureMergeJson("current_user", p);

export const clearEncryptedAuthUser = () => {
  secureRemove("user");
  secureRemove("current_user");
};
