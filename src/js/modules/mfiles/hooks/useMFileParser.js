import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { normalizeMFileName } from "@/modules/mfiles/utils/mfileFormat";
import { parseMFileContent } from "@/modules/mfiles/utils/mfileParser";

const readFileText = async (file) => {
  if (!file) return "";
  if (typeof file.text === "function") return await file.text();
  return "";
};

const getDisplayName = (file) => {
  const name = file?.name || "";
  return normalizeMFileName(name);
};

export default function useMFileParser(selectedFiles, expected = null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [parsed, setParsed] = useState(null);

  const lastKeyRef = useRef("");

  const file = useMemo(() => {
    if (!Array.isArray(selectedFiles) || selectedFiles.length === 0) return null;
    return selectedFiles[selectedFiles.length - 1] || null;
  }, [selectedFiles]);

  const parse = useCallback(
    async (f, exp = expected) => {
      if (!f) return;

      const key = `${f?.name || ""}-${f?.size || ""}-${f?.lastModified || ""}-${JSON.stringify(exp || {})}`;
      if (lastKeyRef.current === key && parsed) return;
      lastKeyRef.current = key;

      setLoading(true);
      setError("");
      setParsed(null);

      try {
        const content = await readFileText(f);
        const displayName = getDisplayName(f);
        const res = parseMFileContent(content, displayName, exp);

        if (!res.ok) {
          setError(res.error || "No se pudo leer el archivo.");
          setParsed(null);
          setLoading(false);
          return;
        }

        setParsed(res.result);
        setLoading(false);
      } catch (e) {
        setError(e?.message || "Error leyendo el archivo.");
        setParsed(null);
        setLoading(false);
      }
    },
    [parsed, expected]
  );

  useEffect(() => {
    if (file) parse(file, expected);
  }, [file, parse, expected]);

  const clear = useCallback(() => {
    lastKeyRef.current = "";
    setLoading(false);
    setError("");
    setParsed(null);
  }, []);

  return {
    loading,
    error,
    parsed,
    parse,
    clear,
  };
}
