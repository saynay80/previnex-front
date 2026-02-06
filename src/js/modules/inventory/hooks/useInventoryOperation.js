import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

const OPERATION_SHOW_ENDPOINT = (id) => `/operations/show/${id}`;
const OPERATIONS_UPDATE_ENDPOINT = (id) => `/operations/update/${id}`;

const safeJsonParse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const normalizeId = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const toNumOrEmpty = (v) => {
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  return Number.isFinite(n) ? n : "";
};

const normalizeInitialData = (op = {}) => ({
  pedimento_number: String(op?.pedimento_number ?? ""),
  reference_number: String(op?.reference_number ?? ""),
  customs_entry_key_id: toNumOrEmpty(op?.customs_entry_key_id),
  traffic_type_id: toNumOrEmpty(op?.traffic_type_id),
  type_operation_id: toNumOrEmpty(op?.type_operation_id),
  customer_id: toNumOrEmpty(op?.customer_id),
  import_export_id: toNumOrEmpty(op?.import_export_id),
  customs_clearance_office_id: toNumOrEmpty(op?.customs_clearance_office_id),
  customs_entry_exit_office_id: toNumOrEmpty(op?.customs_entry_exit_office_id),
  country_id: toNumOrEmpty(op?.country_id),
  customs_agent_id: toNumOrEmpty(op?.customs_agent_id),
  transport_line_id: toNumOrEmpty(op?.transport_line_id),
  supplier_id: toNumOrEmpty(op?.supplier_id),
  operation_status_id: toNumOrEmpty(op?.operation_status_id),
  status_id: toNumOrEmpty(op?.status_id) || 1,
});

const unwrapSuccess = (res) => {
  if (!res) return null;
  if (res?.data?.data) return res.data.data;
  if (res?.data && typeof res.data === "object" && "id" in res.data) return res.data;
  if (typeof res === "object" && "id" in res) return res;
  return null;
};

export const useInventoryOperation = ({ t }) => {
  const [redirectParam, setRedirectParam] = useState(null);
  const [operationId, setOperationId] = useState(null);
  const [operation, setOperation] = useState(null);
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formRenderKey, setFormRenderKey] = useState(1);

  const mountedRef = useRef(true);
  const hydratedRef = useRef(false);
  const lastFetchRef = useRef({ id: null, promise: null });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem("redirectParam");
    if (!raw) {
      hydratedRef.current = true;
      setRedirectParam(null);
      setOperationId(null);
      setLoading(false);
      return;
    }

    const parsed = safeJsonParse(raw);
    const param = parsed && typeof parsed === "object" ? parsed : { value: raw };
    setRedirectParam(param);

    const id =
      normalizeId(param?.operation_id) ??
      normalizeId(param?.id) ??
      normalizeId(param?.value) ??
      null;

    setOperationId(id);

    const opCandidate =
      (param && typeof param === "object" && (param.operation || param.data || param.row)) ||
      (param && typeof param === "object" && param.pedimento_number ? param : null);

    const op = opCandidate?.operation || opCandidate?.data || opCandidate?.row || opCandidate;

    if (op && typeof op === "object" && (op?.pedimento_number || op?.reference_number || op?.id)) {
      hydratedRef.current = true;
      const opId = normalizeId(op?.id) ?? id;
      setOperationId(opId);
      setOperation(op);
      setInitialData(normalizeInitialData(op));
      setFormRenderKey((k) => k + 1);
      setLoading(false);
      return;
    }

    hydratedRef.current = false;

    if (!id) {
      hydratedRef.current = true;
      setLoading(false);
    }
  }, []);

  const fetchOperationById = useCallback(async (id) => {
    const res = await apiService.get(OPERATION_SHOW_ENDPOINT(id));
    return unwrapSuccess(res);
  }, []);

  const refresh = useCallback(async () => {
    if (!operationId) {
      if (mountedRef.current) setLoading(false);
      return;
    }

    if (hydratedRef.current && operation && initialData) {
      if (mountedRef.current) setLoading(false);
      return;
    }

    if (lastFetchRef.current.id === operationId && lastFetchRef.current.promise) {
      return lastFetchRef.current.promise;
    }

    const p = (async () => {
      if (mountedRef.current) setLoading(true);

      try {
        const found = await fetchOperationById(operationId);
        if (!found) {
          await SweetAlert("warning", {
            title: t?.("not_found_title", "No encontrado"),
            text: t?.("not_found_text", "No se pudo cargar la operación."),
          });
          return;
        }

        if (!mountedRef.current) return;

        hydratedRef.current = true;
        setOperation(found);
        setInitialData(normalizeInitialData(found));
        setFormRenderKey((k) => k + 1);
      } catch (e) {
        await SweetAlert("error", {
          title: t?.("error_title", "Error"),
          text: e?.message || t?.("error_text", "No se pudo cargar la operación."),
        });
      } finally {
        if (mountedRef.current) setLoading(false);
        if (lastFetchRef.current.id === operationId) {
          lastFetchRef.current.promise = null;
        }
      }
    })();

    lastFetchRef.current = { id: operationId, promise: p };
    return p;
  }, [operationId, fetchOperationById, t, operation, initialData]);

  useEffect(() => {
    if (!operationId) return;
    refresh();
  }, [operationId, refresh]);

  const endpointSave = useMemo(() => {
    return operationId ? OPERATIONS_UPDATE_ENDPOINT(operationId) : null;
  }, [operationId]);

  const title = useMemo(() => {
    const ped = redirectParam?.pedimento || operation?.pedimento_number || "";
    const ref = redirectParam?.reference || operation?.reference_number || "";
    const mid = ped && ref ? " / " : "";
    const suffix = ped || ref ? ` — ${ped}${mid}${ref}` : "";
    return `${t("title")}${suffix}`;
  }, [t, redirectParam, operation]);

  const bumpFormKey = useCallback(() => {
    setFormRenderKey((k) => k + 1);
  }, []);

  return {
    redirectParam,
    operationId,
    operation,
    initialData,
    loading,
    formRenderKey,
    endpointSave,
    title,
    bumpFormKey,
    refresh,
    hasTxt: Boolean(operation?.txt),
  };
};
