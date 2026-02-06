let mode = "memory";
let dirHandle = null;

const key = (subpath, filename) => `options:${subpath}/${filename}`;

const ensureDir = async (base, subpath) => {
  let current = base;
  const segments = (subpath || "").split("/").filter(Boolean);
  for (const s of segments) current = await current.getDirectoryHandle(s, { create: true });
  return current;
};

export const OptionsRepo = {
  setMode(m) { mode = m; },
  hasDirectory() { return !!dirHandle; },
  async requestDirectory() { dirHandle = await window.showDirectoryPicker(); return dirHandle; },
  async writeJson(subpath, filename, data) {
    if (mode === "fs" && dirHandle && window.showDirectoryPicker) {
      const dir = await ensureDir(dirHandle, subpath);
      const fh = await dir.getFileHandle(filename, { create: true });
      const w = await fh.createWritable();
      await w.write(JSON.stringify(data, null, 2));
      await w.close();
      return true;
    } else {
      localStorage.setItem(key(subpath, filename), JSON.stringify(data));
      return true;
    }
  },
  async readJson(subpath, filename) {
    if (mode === "fs" && dirHandle && window.showDirectoryPicker) {
      try {
        const dir = await ensureDir(dirHandle, subpath);
        const fh = await dir.getFileHandle(filename);
        const file = await fh.getFile();
        const text = await file.text();
        return JSON.parse(text);
      } catch (e) {
        const raw = localStorage.getItem(key(subpath, filename));
        return raw ? JSON.parse(raw) : null;
      }
    } else {
      const raw = localStorage.getItem(key(subpath, filename));
      return raw ? JSON.parse(raw) : null;
    }
  }
};
