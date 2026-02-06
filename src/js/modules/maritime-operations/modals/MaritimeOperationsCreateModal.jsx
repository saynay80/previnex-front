import { useEffect, useMemo, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import SelectManualField from "@/components/shared/SelectManualField";
import { getMaritimeOperationsFormConfig } from "./MaritimeOperationsModals";

const InjectHiddenValue = ({ target, value, onChange }) => {
  useEffect(() => {
    if (typeof target === "undefined" || target === null) return;
    const same =
      (typeof value === "boolean" || typeof target === "boolean")
        ? Boolean(value) === Boolean(target)
        : String(value ?? "") === String(target ?? "");
    if (!same) onChange(target);
  }, [target, value, onChange]);
  return null;
};

const AutoSetStatusField = ({ value, onChange, options, label, disabled }) => {
  useEffect(() => {
    if (Array.isArray(options) && options.length > 0 && String(value ?? "") !== "2") {
      onChange("2");
    }
  }, [options, value, onChange]);

  return (
    <SelectManualField
      name="operation_status_id"
      label={label || "Estado de Operación"}
      options={options}
      value={String(value ?? "2")}
      onChange={(_, v) => onChange(v)}
      disabled={!!disabled}
    />
  );
};

const MaritimeOperationsCreateModal = ({
  onClose,
  onSaved,
  mode = "create",
  initialData = null,
  titleOverride = null,
  beforeSubmit = null,
  rectifySaveEndpoint = null,
  sectionName,
  permissions,
  rectifyBase = "operation"
}) => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    (async () => {
      const cfg = await getMaritimeOperationsFormConfig(sectionName, permissions);
      setConfig(cfg);
    })();
  }, [sectionName, permissions]);

  const isRectify = mode === "rectify";
  const baseIsRectified = rectifyBase === "rectified";
  const opId = initialData?.id;

  const canCreate = !!permissions?.w;
  const canUpdate = !!permissions?.u;
  const canSave = isRectify ? canUpdate : canCreate;

  const finalTitle = useMemo(() => {
    if (titleOverride) return titleOverride;
    if (isRectify) return config?.titleRectify || "Rectificar operación marítima";
    return config?.titleCreate || "Nueva operación marítima";
  }, [titleOverride, isRectify, config?.titleRectify, config?.titleCreate]);

  const finalEndpointSave = useMemo(() => {
    if (isRectify) {
      return rectifySaveEndpoint || config?.saveRectifiedEndpoint || "/maritime-operations/create_rectify";
    }
    return config?.saveEndpoint || null;
  }, [isRectify, rectifySaveEndpoint, config?.saveRectifiedEndpoint, config?.saveEndpoint]);

  const finalMethod = useMemo(() => null, []);

  const finalEndpointFetch = useMemo(() => {
    if (!isRectify || !opId) return null;
    return baseIsRectified
      ? `/maritime-operations/show/rectify/${opId}`
      : `/maritime-operations/show/${opId}`;
  }, [isRectify, opId, baseIsRectified]);

  const initialDataForForm = useMemo(() => {
    if (!isRectify) return initialData || {};

    const base = {
      ...(initialData || {}),
      operation_status_id: "2",
      rectified: true
    };

    if (opId) {
      if (baseIsRectified) {
        base.children_operation_id = String(opId);
        delete base.operation_id;
      } else {
        base.operation_id = String(opId);
        delete base.children_operation_id;
      }
    }

    return base;
  }, [isRectify, initialData, opId, baseIsRectified]);

  const finalFields = useMemo(() => {
    const base = [...(config?.fields || [])];
     if (!isRectify) return base.filter((f) => f.name !== "reference");

    let mapped = base.map((f) => {
      if (f?.name !== "operation_status_id") return f;
      return {
        ...f,
        render: ({ value, onChange, options, data }) => (
          <AutoSetStatusField
            value={value}
            onChange={onChange}
            options={options}
            label={f.label}
            disabled={typeof f.disabled === "function" ? f.disabled(data) : f.disabled}
          />
        )
      };
    });

    const rectField = {
      name: "rectified",
      type: "text",
      colSize: 12,
      render: ({ value, onChange }) => (
        <InjectHiddenValue target={true} value={value} onChange={onChange} />
      )
    };

    const rectIdx = mapped.findIndex((f) => f.name === "rectified");
    if (rectIdx >= 0) mapped[rectIdx] = { ...mapped[rectIdx], ...rectField };
    else mapped.push(rectField);

    if (opId) {
      const fieldName = baseIsRectified ? "children_operation_id" : "operation_id";

      const opField = {
        name: fieldName,
        type: "text",
        colSize: 12,
        render: ({ value, onChange }) => (
          <InjectHiddenValue target={String(opId)} value={value} onChange={onChange} />
        )
      };

      const opIdx = mapped.findIndex((f) => f.name === fieldName);
      if (opIdx >= 0) mapped[opIdx] = { ...mapped[opIdx], ...opField };
      else mapped.push(opField);

      mapped = mapped.filter((f) =>
        baseIsRectified ? f.name !== "operation_id" : f.name !== "children_operation_id"
      );
    }

    return mapped;
  }, [config?.fields, isRectify, opId, baseIsRectified]);

  if (!config) return null;

  return (
    <DynamicSmartForm
      mode="modal"
      formMode="create"
      title={finalTitle}
      fields={finalFields}
      sectionName={sectionName}
      permissions={permissions}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
      endpointFetch={finalEndpointFetch}
      initialData={initialDataForForm}
      endpointSave={finalEndpointSave}
      method={finalMethod}
      submitMode={isRectify ? "all" : "edited"}
      beforeSubmit={async (vals) => {
        if (isRectify) {
          vals.rectified = true;

          if (baseIsRectified) {
            vals.children_operation_id = String(opId || vals.children_operation_id || "");
            delete vals.operation_id;
          } else {
            vals.operation_id = String(opId || vals.operation_id || "");
            delete vals.children_operation_id;
          }
        }

        if (beforeSubmit) return await beforeSubmit(vals);
        return true;
      }}
      hideSaveIf={() => false}
      onClose={onClose}
      onSubmitSuccess={onSaved}
      modalSize="modal-xl"
      canSave={canSave}
    />
  );
};

export default MaritimeOperationsCreateModal;
