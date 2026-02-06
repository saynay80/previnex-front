import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import InputField from "@/components/shared/InputField";
import SelectManualField from "@/components/shared/SelectManualField";
import CheckboxField from "@/components/shared/CheckboxField";
import Button from "@/components/shared/Button";
import Card from "@/components/shared/Card";
import Modal from "@/components/shared/Modal";
import apiService from "@/services/apiService";
import useValidation from "@/hooks/global/useValidation";
import SweetAlert from "@/components/sweet/SweetAlert";
import { showLoader, hideLoader } from "@/components/global/globalLoader";
import QRCodeInline from "@/components/tools/QRCodeGenerator";
import BarcodeInline from "@/components/tools/BarcodeGenerator";
import PasswordRulesLegend from "@/components/shared/PasswordRulesLegend";

// Helpers para QR / Barcode
const getValueByPath = (obj, path) =>
  path?.split(".").reduce((acc, k) => (acc ? acc[k] : undefined), obj);

// Helpers de fechas
const isISODateLike = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v);

const normalizeDateForInput = (v) => {
  if (!v) return "";
  if (typeof v === "string") {
    if (isISODateLike(v)) return v.slice(0, 10);
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return "";
  }
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 10);
  return "";
};

const normalizeTimeForInput = (v) => {
  if (!v) return "";
  if (typeof v === "string") {
    if (/^\d{2}:\d{2}/.test(v)) return v.slice(0, 5);
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(11, 16);
    return "";
  }
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(11, 16);
  return "";
};

const normalizeDateTimeForInput = (v) => {
  if (!v) return "";
  if (typeof v === "string") {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 16);
    return "";
  }
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v.toISOString().slice(0, 16);
  return "";
};

const formatDateForView = (v) => {
  if (!v) return "";
  if (isISODateLike(v)) {
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d.toLocaleDateString("es-MX");
    return v.slice(0, 10);
  }
  const d = new Date(v);
  if (!Number.isNaN(d.getTime())) return d.toLocaleDateString("es-MX");
  return String(v);
};

const formatTimeForView = (v) => {
  if (!v) return "";
  if (typeof v === "string" && /^\d{2}:\d{2}/.test(v)) return v.slice(0, 5);
  const d = new Date(v);
  if (!Number.isNaN(d.getTime()))
    return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
  return String(v);
};

const formatDateTimeForView = (v) => {
  if (!v) return "";
  const d = new Date(v);
  if (!Number.isNaN(d.getTime()))
    return d.toLocaleString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  return String(v);
};

// Helpers QR/Barcode
const resolveCodeData = (field, data) => {
  if (typeof field.dataFn === "function") return field.dataFn(data);
  if (typeof field.data === "string" && field.data) return field.data;
  if (typeof field.dataKey === "string") {
    const val = getValueByPath(data, field.dataKey);
    return val == null ? "" : String(val);
  }
  return "";
};

// Password rules
const countMatches = (str, regex) => (str.match(regex) || []).length;

const computePasswordRules = (password, data = {}) => {
  const v = String(password || "");
  const lower = v.toLowerCase();

  const info = data.__userInfo || data.user || {};
  const tokens = [
    data.name,
    data.last_name,
    data.second_last_name,
    info.name,
    info.last_name,
    info.second_last_name,
    info.username,
  ]
    .filter(Boolean)
    .flatMap((s) => String(s).toLowerCase().split(/\s+/))
    .filter((t) => t.length >= 3);

  const noPersonal = tokens.length === 0 ? true : !tokens.some((t) => lower.includes(t));

  return {
    minLength: v.length >= 12,
    twoUpper: countMatches(v, /[A-ZÁÉÍÓÚÑ]/g) >= 2,
    twoLower: countMatches(v, /[a-záéíóúñ]/g) >= 2,
    twoNumbers: countMatches(v, /\d/g) >= 2,
    twoSpecial: countMatches(v, /[^A-Za-z0-9ÁÉÍÓÚáéíóúñÑ]/g) >= 2,
    noPersonal,
  };
};

// Helpers de visibilidad
const isFilled = (v) =>
  !(
    v === undefined ||
    v === null ||
    v === "" ||
    v === false ||
    v === 0 ||
    v === "0"
  );

const DynamicSmartForm = ({
  mode = "card",
  formMode = "create",
  title = "",
  fields = [],
  endpointFetch = null,
  endpointSave = null,
  sharedSelectEndpoint = null,
  method = null,
  submitMode = "edited",
  sectionName = null,
  permissions = {},
  onSubmitSuccess = null,
  onClose = null,
  beforeSubmit = null,
  afterSubmit = null,
  initialData = {},
  cardClass = "p-3",
  modalSize = "modal-lg",
  reloadKey = null,
  onReload = null,
  autoModeStatusField = null,
  autoModeViewOn = 3,
  hideSaveIf = null,
  onDataChange = null,
  customFooterButtons = null,
  scrollY = true,
  cardMaxHeight = "90vh",
  cardStyle = {},
}) => {
  const [internalFormMode, setInternalFormMode] = useState(formMode);
  const [formData, setFormData] = useState(initialData);
  const [originalData, setOriginalData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [selectOptions, setSelectOptions] = useState({});
  const [rawSources, setRawSources] = useState({});
  const [pendingInitData, setPendingInitData] = useState(null);
  const didInitDependencies = useRef(false);

  const [sharedLoaded, setSharedLoaded] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [depsLoaded, setDepsLoaded] = useState(false);
  const loaderShownRef = useRef(false);

  const needsShared = !!sharedSelectEndpoint;
  const needsFetch = !!endpointFetch;

  const isReadonly = internalFormMode === "view" || !endpointSave;
  const { validationStates, validateField, isFormValid, hasInvalidFields } = useValidation(
    fields,
    formData
  );

  const canWrite = !sectionName || permissions.w;
  const canUpdate = !sectionName || permissions.u;
  const canSave = internalFormMode === "create" ? canWrite : canUpdate;

  const colClass = (colSize) => (colSize ? `col-md-${colSize}` : "col-md-12");
  const shouldHideSave = useMemo(
    () => (typeof hideSaveIf === "function" ? !!hideSaveIf(formData) : false),
    [hideSaveIf, formData]
  );

  // mapOptions base, filtrando por filterOptions si viene desde el field
  const mapOptions = useCallback((options, field = {}) => {
    if (!Array.isArray(options)) return [];
    const valueKey = field.optionValue || "id";
    const labelKey = field.optionLabel || "name";

    let list = options;

    if (typeof field.filterOptions === "function") {
      list = list.filter((o) => field.filterOptions(o, null));
    }

    return list.map((o) => ({
      value: o?.[valueKey]?.toString?.(),
      label: o?.[labelKey],
      __raw: o,
    }));
  }, []);

  // onDataChange (ej. para operaciones: guide_number, packages_count)
  const lastSentRef = useRef({ g: "", p: null });
  useEffect(() => {
    if (!onDataChange) return;
    const g = formData?.guide_number ?? "";
    const p = formData?.packages_count ?? null;

    if (lastSentRef.current.g !== g || String(lastSentRef.current.p ?? "") !== String(p ?? "")) {
      lastSentRef.current = { g, p };
      onDataChange({ guide_number: g, packages_count: p });
    }
  }, [formData?.guide_number, formData?.packages_count, onDataChange]);

  const extractData = (res) => res?.data?.data || res?.data || {};

  const loadSharedSelects = useCallback(async () => {
    if (!sharedSelectEndpoint) {
      setSharedLoaded(true);
      return;
    }
    setSharedLoaded(false);
    try {
      const res = await apiService.get(sharedSelectEndpoint);
      const data = extractData(res);
      const opts = {};
      fields.forEach((f) => {
        if (f.type === "select" && f.sourceKey) {
          opts[f.name] = mapOptions(data[f.sourceKey] || [], f);
        }
      });
      setRawSources(data);
      setSelectOptions((prev) => ({ ...prev, ...opts }));
    } finally {
      setSharedLoaded(true);
    }
  }, [sharedSelectEndpoint, fields, mapOptions]);

  const fetchInitialData = useCallback(async () => {
    if (!endpointFetch) {
      setDataLoaded(true);
      setDepsLoaded(true);
      return;
    }
    setDataLoaded(false);
    setDepsLoaded(false);
    setFormData({});
    setOriginalData({});
    try {
      const res = await apiService.get(endpointFetch);
      const data = extractData(res);
      setFormData(data);
      setOriginalData(data);
      setPendingInitData(data);
      didInitDependencies.current = false;
      setSaved(false);

      if (autoModeStatusField && data[autoModeStatusField] !== undefined) {
        const val = Number(data[autoModeStatusField]);
        setInternalFormMode(val >= autoModeViewOn ? "view" : "auto");
      }
    } finally {
      setDataLoaded(true);
    }
  }, [endpointFetch, autoModeStatusField, autoModeViewOn]);

  const dependencyGraph = useMemo(() => {
    const graph = {};
    fields.forEach((f) => {
      if (Array.isArray(f.dependsOn)) {
        f.dependsOn.forEach((p) => {
          if (!graph[p]) graph[p] = new Set();
          graph[p].add(f.name);
        });
      }
    });
    return graph;
  }, [fields]);

  const getDescendants = useCallback(
    (name) => {
      const visited = new Set();
      const stack = [name];
      while (stack.length) {
        const n = stack.pop();
        const children = dependencyGraph[n];
        if (children) {
          children.forEach((c) => {
            if (!visited.has(c)) {
              visited.add(c);
              stack.push(c);
            }
          });
        }
      }
      visited.delete(name);
      return Array.from(visited);
    },
    [dependencyGraph]
  );

  // Versión extendida de evaluateShowIf (showAfter / dependsOn / showIf)
  const evaluateShowIf = useCallback((field, data) => {
    const after = field.showAfter || field.showAfterFields;
    if (after) {
      const list = Array.isArray(after) ? after : [after];
      const allFilled = list.every((n) => isFilled(data?.[n]));
      if (!allFilled) return false;
    }

    if (field.dependsOn) {
      const deps = Array.isArray(field.dependsOn) ? field.dependsOn : [field.dependsOn];
      const allDepsFilled = deps.every((n) => isFilled(data?.[n]));
      if (!allDepsFilled) return false;
    }

    if (typeof field.showIf === "function") {
      try {
        return !!field.showIf(data);
      } catch {
        return true;
      }
    }
    return true;
  }, []);

  const handleOptionFill = useCallback((fill) => {
    if (!fill) return;
    const process = (arr, fieldCfg) => {
      if (!Array.isArray(arr)) return [];
      if (typeof fieldCfg.map === "function") {
        return arr.map((item) => {
          const mapped = fieldCfg.map(item);
          return { ...mapped, __raw: item };
        });
      }
      return arr.map((item) => ({
        value: item?.id?.toString?.() ?? item?.value,
        label: item?.name ?? item?.label ?? item?.text,
        __raw: item,
      }));
    };
    if (Array.isArray(fill)) {
      const updates = {};
      fill.forEach((f) => {
        updates[f.targetField] = process(f.options, f);
      });
      setSelectOptions((prev) => ({ ...prev, ...updates }));
    } else if (fill.targetField) {
      setSelectOptions((prev) => ({
        ...prev,
        [fill.targetField]: process(fill.options, fill),
      }));
    }
  }, []);

  const runInitialDependencies = useCallback(
    async (dataSnapshot) => {
      if (!dataSnapshot) return;
      const updates = {};
      const applyUpdate = (fieldName, value) => {
        if (value === undefined || value === null || value === "") return;
        if (
          dataSnapshot[fieldName] !== undefined &&
          dataSnapshot[fieldName] !== null &&
          dataSnapshot[fieldName] !== ""
        )
          return;
        updates[fieldName] = value;
        dataSnapshot[fieldName] = value;
      };

      for (const field of fields) {
        const currentValue = dataSnapshot[field.name];
        if (currentValue === undefined || currentValue === null || currentValue === "") continue;

        // onChangeMap inicial
        if (field.onChangeMap) {
          const { sourceKey, fromField, targetField } = field.onChangeMap;
          if (targetField && fromField) {
            let sourcedValue;
            const options = selectOptions[field.name] || [];
            const selected = options.find(
              (opt) => opt.value?.toString() === currentValue?.toString?.()
            );
            if (
              selected?.__raw &&
              selected.__raw[fromField] !== undefined &&
              selected.__raw[fromField] !== null
            ) {
              sourcedValue = selected.__raw[fromField];
            } else if (sourceKey && rawSources[sourceKey]) {
              const raw = rawSources[sourceKey].find((item) => {
                const valueKey = field.optionValue || "id";
                return item?.[valueKey]?.toString?.() === currentValue?.toString?.();
              });
              if (raw && raw[fromField] !== undefined && raw[fromField] !== null) {
                sourcedValue = raw[fromField];
              }
            }
            if (sourcedValue !== undefined) applyUpdate(targetField, sourcedValue);
          }
        }

        // onFetch inicial
        if (field.onFetch && field.onFetch.fill?.targetField) {
          const cfg = field.onFetch;
          const targetField = cfg.fill.targetField;
          const hasOptions =
            Array.isArray(selectOptions[targetField]) && selectOptions[targetField].length > 0;
          if (!hasOptions) {
            const requestMethod = cfg.method || "GET";
            const url =
              typeof cfg.url === "function" ? cfg.url(dataSnapshot) : cfg.url || "";

            let apiKey =
              typeof cfg.apiKey === "function" ? cfg.apiKey(dataSnapshot) : cfg.apiKey;
            if (!apiKey) apiKey = "default";
            if (!apiKey.startsWith("api") && apiKey !== "default") apiKey = `api${apiKey}`;

            let payload = {};
            if (typeof cfg.body === "function") {
              payload = cfg.body(dataSnapshot) || {};
            } else {
              if (cfg.body) payload = { ...cfg.body };
              (cfg.bodyFields || []).forEach((k) => {
                payload[k] = dataSnapshot?.[k];
              });
              Object.entries(cfg.bodyMap || {}).forEach(([target, src]) => {
                payload[target] = dataSnapshot?.[src];
              });
            }

            try {
              const result = await apiService.request(
                requestMethod,
                url,
                Object.keys(payload).length ? payload : null,
                apiKey
              );
              const arr = result?.data?.data || result?.data || result;
              handleOptionFill({
                targetField,
                options: Array.isArray(arr) ? arr : [],
                map: cfg.fill.map,
              });

              if (Array.isArray(result?.set)) {
                result.set.forEach(({ targetField: setField, value }) => {
                  if (setField) {
                    updates[setField] = value;
                    dataSnapshot[setField] = value;
                  }
                });
              }
            } catch (error) {
              console.error("DynamicSmartForm initialization fetch error:", error);
            }
          }
        }
      }

      if (Object.keys(updates).length) setFormData((prev) => ({ ...prev, ...updates }));
    },
    [fields, selectOptions, rawSources, handleOptionFill]
  );

  const resetCascade = useCallback(
    (name) => {
      const toReset = getDescendants(name);
      if (!toReset.length) return;
      setFormData((prev) => {
        const next = { ...prev };
        toReset.forEach((n) => delete next[n]);
        return next;
      });
    },
    [getDescendants]
  );

  const isFieldDisabled = useCallback(
    (field, data) =>
      isReadonly ||
      (typeof field?.disabled === "function" ? field.disabled(data) : !!field?.disabled),
    [isReadonly]
  );

  const handleChange = async (name, value) => {
    setSaved(false);

    const field = fields.find((f) => f.name === name);
    if (isFieldDisabled(field, formData)) return;

    const cleanedValue = field
      ? validateField(
          name,
          value,
          field.validationType,
          field.required,
          field.type,
          field.minLength,
          field.maxLength
        )
      : validateField(name, value);

    const nextData = { ...formData, [name]: cleanedValue };
    setFormData(nextData);

    // Confirmaciones de password
    if (field?.name === "password_confirmation" || field?.confirmWith) {
      const baseName = field.confirmWith || "password";
      const baseVal = nextData?.[baseName] ?? "";
      if (baseVal && String(cleanedValue ?? "") !== String(baseVal ?? "")) {
        validateField(name, cleanedValue, "Las contraseñas no coinciden", true, field.type);
      }
    }

    if (name === "password") {
      const confirmField = fields.find(
        (f) => f.name === "password_confirmation" || f.confirmWith === "password"
      );
      if (confirmField) {
        const cName = confirmField.name;
        const cVal = nextData?.[cName];
        if (cVal && String(cVal) !== String(cleanedValue ?? "")) {
          validateField(cName, cVal, "Las contraseñas no coinciden", true, confirmField.type);
        }
      }
    }

    resetCascade(name);

    // onChangeMap normal
    if (field?.onChangeMap) {
      const { sourceKey, fromField, targetField } = field.onChangeMap;
      const options = selectOptions[name] || [];
      const selected = options.find(
        (o) => o.value?.toString() === (cleanedValue ?? "").toString()
      );

      if (selected?.__raw && fromField && targetField) {
        setFormData((prev) => ({
          ...prev,
          [targetField]: selected.__raw[fromField],
        }));
      } else if (sourceKey && rawSources[sourceKey]) {
        const raw = rawSources[sourceKey]?.find((r) => {
          const vk = field.optionValue || "id";
          return r[vk]?.toString() === (cleanedValue ?? "").toString();
        });
        if (raw && fromField && targetField) {
          setFormData((prev) => ({
            ...prev,
            [targetField]: raw[fromField],
          }));
        }
      }
    }

    // onFetch en cambio de campo
    if (field?.onFetch) {
      showLoader();
      try {
        const cfg = field.onFetch;
        const requestMethod = cfg.method || "GET";
        const url = typeof cfg.url === "function" ? cfg.url(nextData) : cfg.url || "";

        let apiKey = "default";
        if (typeof cfg.apiKey === "function") apiKey = cfg.apiKey(nextData);
        else if (typeof cfg.apiKey === "string") apiKey = cfg.apiKey;
        if (!apiKey) apiKey = "default";
        if (!apiKey.startsWith("api") && apiKey !== "default") apiKey = `api${apiKey}`;

        let payload = {};
        if (typeof cfg.body === "function") {
          payload = cfg.body(nextData) || {};
        } else {
          if (cfg.body) payload = { ...cfg.body };
          (cfg.bodyFields || []).forEach((k) => {
            payload[k] = nextData?.[k];
          });
          Object.entries(cfg.bodyMap || {}).forEach(([target, src]) => {
            payload[target] = nextData?.[src];
          });
        }

        const result = await apiService.request(
          requestMethod,
          url,
          Object.keys(payload).length ? payload : null,
          apiKey
        );

        if (cfg.fill) {
          const arr = result?.data?.data || result?.data || result;
          handleOptionFill({
            targetField: cfg.fill.targetField,
            options: Array.isArray(arr) ? arr : [],
            map: cfg.fill.map,
          });
        }

        if (Array.isArray(result?.set)) {
          const nextSet = {};
          result.set.forEach(({ targetField, value }) => (nextSet[targetField] = value));
          if (Object.keys(nextSet).length) setFormData((prev) => ({ ...prev, ...nextSet }));
        }
      } finally {
        hideLoader();
      }
    }
  };

  const buildPayload = () => {
    const payload = {};
    fields.forEach((f) => {
      const changed = originalData[f.name] !== formData[f.name];
      if (submitMode === "all" || changed || f.forceSend === true) {
        payload[f.name] = formData[f.name];
      }
    });
    return payload;
  };

  const handleSubmit = async (e) => {
    showLoader();
    if (e?.preventDefault) e.preventDefault();
    if (loading || isReadonly || !endpointSave) return;
    if (hasInvalidFields() || !isFormValid()) return;

    if (beforeSubmit) {
      try {
        const ok = await beforeSubmit(formData);
        if (ok === false) return;
      } catch (err) {
        console.error("beforeSubmit error:", err);
        return;
      } finally {
        hideLoader();
      }
    }

    setLoading(true);
    const payload = buildPayload();

    let finalMethod = method;
    if (!method && endpointSave?.toLowerCase().includes("update")) finalMethod = "put";
    if (!finalMethod) finalMethod = "post";

    let res;
    if (finalMethod === "put" || finalMethod === "patch") {
      res = await apiService[finalMethod](endpointSave, payload);
    } else {
      res = await apiService.post(endpointSave, payload);
    }

    if (res?.status === false) {
      hideLoader();
      if (res?.errors) {
        Object.entries(res.errors).forEach(([fieldName, messages]) => {
          validateField(fieldName, formData[fieldName], messages[0]);
        });
      }
      await SweetAlert("error", { text: res?.message || "Error" });
      setSaved(false);
      setLoading(false);
      return;
    }

    await SweetAlert("success", { text: res?.message || "Guardado" });

    if (afterSubmit) await afterSubmit(res);
    if (onReload) onReload();

setSaved(true);
if (onSubmitSuccess) onSubmitSuccess(res);
if (mode === "modal" && onClose) onClose();

setLoading(false);
hideLoader();

  };

  const initialHiddenDefaults = useMemo(() => {
    const d = {};
    fields.forEach((f) => {
      if (f.type === "hidden") {
        if (typeof f.customValue !== "undefined") d[f.name] = f.customValue;
        else if (typeof f.defaultValue !== "undefined") d[f.name] = f.defaultValue;
      }
    });
    return d;
  }, [fields]);

  useEffect(() => {
    setFormData((prev) => ({ ...initialHiddenDefaults, ...prev }));
  }, [initialHiddenDefaults]);

  useEffect(() => {
    setDepsLoaded(false);
    setSharedLoaded(false);
    setDataLoaded(false);
    (async () => {
      await loadSharedSelects();
      await fetchInitialData();
    })();
  }, [loadSharedSelects, fetchInitialData]);

  useEffect(() => {
    if (reloadKey) fetchInitialData();
  }, [reloadKey, fetchInitialData]);

  useEffect(() => {
    if (!pendingInitData || didInitDependencies.current) return;

    let cancelled = false;
    const snapshot = { ...pendingInitData };
    (async () => {
      try {
        await runInitialDependencies(snapshot);
      } finally {
        if (!cancelled) {
          didInitDependencies.current = true;
          setPendingInitData(null);
          setDepsLoaded(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pendingInitData, runInitialDependencies]);

  useEffect(() => {
    const doneShared = !needsShared || sharedLoaded;
    const doneFetch = !needsFetch || dataLoaded;
    const doneDeps = !needsFetch || depsLoaded;
    const allDone = doneShared && doneFetch && doneDeps;

    if (!allDone && !loaderShownRef.current) {
      showLoader();
      loaderShownRef.current = true;
    }
    if (allDone && loaderShownRef.current) {
      hideLoader();
      loaderShownRef.current = false;
    }
  }, [needsShared, needsFetch, sharedLoaded, dataLoaded, depsLoaded]);

  const isPending = hasInvalidFields() || !isFormValid();

  const renderReadonlyValue = (field, value) => {
    const t = field.type;
    if (t === "date") return formatDateForView(value);
    if (t === "time") return formatTimeForView(value);
    if (t === "datetime-local") return formatDateTimeForView(value);
    if (t === "select") {
      const opts = selectOptions[field.name] || field.options || [];
      const found = opts.find((o) => o.value?.toString() === (value ?? "").toString());
      return found?.label ?? "";
    }
    if (t === "checkbox") return value ? "Sí" : "No";
    return value == null ? "" : String(value);
  };

  const normalizeValueForInput = (field, value) => {
    if (field.type === "date") return normalizeDateForInput(value);
    if (field.type === "time") return normalizeTimeForInput(value);
    if (field.type === "datetime-local") return normalizeDateTimeForInput(value);
    return value ?? "";
  };

  const fieldsMarkup = (
    <div className="row">
      {fields.map((field) => {
        if (field.type === "hidden") return null;
        const visible = evaluateShowIf(field, formData);
        if (!visible) return null;

        const rawValue =
          formData[field.name] ?? (typeof field.customValue !== "undefined" ? field.customValue : "");
        const value = normalizeValueForInput(field, rawValue);

        const disabledState =
          isReadonly ||
          (typeof field.disabled === "function" ? field.disabled(formData) : field.disabled);

        const col = colClass(field.colSize);
        const validation = validationStates[field.name] || "";

        // Render personalizado
        if (field.render) {
          return (
            <div key={field.name} className={`mb-3 ${col}`}>
              {field.render({
                value: rawValue,
                onChange: (val) => handleChange(field.name, val),
                data: formData,
                options: selectOptions[field.name] || [],
                validationState: validation,
                disabled: disabledState,
              })}
            </div>
          );
        }

        // QR
        if (field.type === "qr") {
          const qrData = resolveCodeData(field, formData);
          const size = field.size || field.qrSize || 180;
          return (
            <div key={field.name} className={`full-center ${col}`}>
              <QRCodeInline data={qrData} size={size} rowData={formData} />
            </div>
          );
        }

        // Barcode
        if (field.type === "barcode") {
          const barData = resolveCodeData(field, formData);
          const width = field.width || field.barWidth || 2;
          const height = field.height || field.barHeight || 80;
          const displayValue = field.displayValue ?? true;
          const format = field.format || "CODE128";
          return (
            <div key={field.name} className={`full-center ${col}`}>
              <BarcodeInline
                data={barData}
                width={width}
                height={height}
                displayValue={displayValue}
                format={format}
                rowData={formData}
              />
            </div>
          );
        }

        // Modo solo lectura
        if (isReadonly) {
          return (
            <div key={field.name} className={`mb-3 ${col}`}>
              {field.label && <label className="mb-1">{field.label}</label>}
              <div className="form-control br-10 p-3 tx-center bg-light">
                {renderReadonlyValue(field, rawValue)}
              </div>
            </div>
          );
        }

        if (field.type === "select") {
          let options = selectOptions[field.name] || field.options || [];

          if (Array.isArray(field.allowedValues) && field.allowedValues.length) {
            const allowed = new Set(field.allowedValues.map((v) => v.toString()));
            options = options.filter(
              (opt) => opt?.value != null && allowed.has(opt.value.toString())
            );
          }

          if (typeof field.allowedValuesGt !== "undefined") {
            const min = Number(field.allowedValuesGt);
            options = options.filter((opt) => {
              const v = Number(opt?.value);
              return !Number.isNaN(v) && v > min;
            });
          }

          if (typeof field.allowedValuesLt !== "undefined") {
            const max = Number(field.allowedValuesLt);
            options = options.filter((opt) => {
              const v = Number(opt?.value);
              return !Number.isNaN(v) && v < max;
            });
          }

          if (Array.isArray(field.excludeValues) && field.excludeValues.length) {
            const excluded = new Set(field.excludeValues.map((v) => v.toString()));
            options = options.filter(
              (opt) => opt?.value == null || !excluded.has(opt.value.toString())
            );
          }

          if (typeof field.filterOptions === "function") {
            options = options.filter((opt) => field.filterOptions(opt, formData));
          }

          return (
            <div key={field.name} className={`mb-3 ${col}`}>
              <SelectManualField
                name={field.name}
                label={field.label}
                options={options}
                value={value}
                onChange={(n, v) => handleChange(n, v)}
                validationState={validation}
                disabled={disabledState}
                icon={field.icon}
              />
            </div>
          );
        }

        // Checkbox
        if (field.type === "checkbox") {
          return (
            <div key={field.name} className={`mb-3 ${col}`}>
              <CheckboxField
                name={field.name}
                label={field.label}
                icon={field.icon}
                value={!!rawValue}
                onChange={(n, v) => handleChange(n, v)}
                disabled={disabledState}
              />
            </div>
          );
        }

        // Inputs normales
        return (
          <div key={field.name} className={`mb-3 ${col}`}>
            <InputField
              type={field.type}
              name={field.name}
              label={field.label}
              value={value}
              onChange={(e) => handleChange(field.name, e?.target ? e.target.value : e)}
              placeholder={field.placeholder}
              validationState={validation}
              disabled={disabledState}
              validationType={field.validationType}
              required={field.required}
              minLength={field.minLength}
              maxLength={field.maxLength}
              onlyIntegers={field.onlyIntegers}
              allowDecimals={field.allowDecimals}
              icon={field.icon}
            />

            {field.validationType === "strongPassword" && (
              <PasswordRulesLegend rules={computePasswordRules(value, formData)} />
            )}
          </div>
        );
      })}
    </div>
  );

  if (mode === "modal") {
    return (
      <Modal
        title={title}
        size={modalSize}
        onClose={onClose}
        onSave={() => handleSubmit()}
        hideSaveButton={true}
        customButtons={
          !isReadonly && canSave && !shouldHideSave
            ? [
                {
                  label: loading
                    ? "Guardando..."
                    : isPending
                    ? "Datos Pendientes"
                    : saved
                    ? "Guardado"
                    : "Guardar",
                  className: `d-flex align-items-center ${
                    isPending ? "btn-secondary" : "btn-success"
                  }`,
                  icon: loading ? (
                    <i className="bi bi-arrow-repeat spinner"></i>
                  ) : (
                    <i className="bi bi-save"></i>
                  ),
                  disabled: loading || isPending,
                  type: "button",
                  onClick: handleSubmit,
                },
              ]
            : []
        }
      >
        {fieldsMarkup}
      </Modal>
    );
  }

  return (
    <Card className={cardClass} scrollY={scrollY} maxHeight={cardMaxHeight} style={cardStyle}>
      <form onSubmit={handleSubmit}>
        {fieldsMarkup}
        {!isReadonly && canSave && (
          <div className="d-flex mt-3 justify-content-end gap-2">
            {typeof customFooterButtons === "function" &&
              customFooterButtons({
                formData,
                isReadonly,
                loading,
                isPending,
                saved,
              })}

            {!shouldHideSave && (
              <Button
                type="submit"
                label={
                  loading
                    ? "Guardando..."
                    : isPending
                    ? "Datos Pendientes"
                    : saved
                    ? "Guardado"
                    : "Guardar"
                }
                defaultEnter={true}
                className={`d-flex align-items-center ${
                  isPending ? "btn-secondary" : "btn-success"
                }`}
                icon={
                  loading ? (
                    <i className="bi bi-arrow-repeat spinner"></i>
                  ) : (
                    <i className="bi bi-save"></i>
                  )
                }
                disabled={loading || isPending}
              />
            )}
          </div>
        )}
      </form>
    </Card>
  );
};

export default DynamicSmartForm;
