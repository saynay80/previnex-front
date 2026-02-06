import React, { useMemo } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import buildOperationEditFields from "./config/operationEditFields";

const OPERATIONS_SELECTS_ENDPOINT = "/operations/selects";

const OperationEditPanel = ({
  t,
  operationId,
  loading,
  initialData,
  endpointSave,
  formRenderKey,
  onReset,
  onSubmitSuccess,
  sectionName,
  permissions,
}) => {
  const fields = useMemo(() => buildOperationEditFields(t), [t]);

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div className="d-flex flex-column">
            <span className="fw-bold">{t("edit_operation")}</span>
            <span className="text-muted" style={{ fontSize: 12 }}>
              {t("edit_subtitle")}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary br-10 d-flex align-items-center gap-2"
            disabled={!initialData || loading}
            onClick={onReset}
          >
            <i className="bi bi-arrow-counterclockwise"></i>
            {t("reset")}
          </button>
        </div>

        {loading ? (
          <div className="d-flex align-items-center gap-2">
            <div className="spinner-border" role="status" aria-hidden="true" />
            <span className="text-muted">{t("loading")}</span>
          </div>
        ) : operationId && initialData ? (
          <DynamicSmartForm
            key={`inv-edit-${operationId}-${formRenderKey}`}
            mode="card"
            formMode="edit"
            title=""
            fields={fields}
            initialData={initialData}
            sharedSelectEndpoint={OPERATIONS_SELECTS_ENDPOINT}
            endpointSave={endpointSave}
            method="put"
            submitMode="all"
            sectionName={sectionName}
            permissions={permissions}
            cardClass="p-0"
            scrollY={false}
            onSubmitSuccess={onSubmitSuccess}
          />
        ) : (
          <div className="alert alert-warning br-10 mb-0">
            {t("no_operation_loaded")}
          </div>
        )}
      </div>
    </div>
  );
};

export default OperationEditPanel;
