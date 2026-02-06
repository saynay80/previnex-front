import React, { useMemo } from "react";
import Button from "@/components/shared/Button";
import OperationGlobalDetailsButton from "@/modules/mfiles/components/OperationGlobalDetailsButton";

const InventoryToolbar = ({
  title,
  operationId,
  pedimento,
  reference,
  loading,
  onBack,
  onUpload,
  hasTxt,
  labels,
}) => {
  const subtitle = useMemo(() => {
    if (!operationId) return labels?.noSelected || "";
    return `${labels?.id || "ID"}: ${operationId}`;
  }, [operationId, labels]);

  return (
    <div className="card border-0 shadow-sm mt-3 br-15">
      <div className="card-body py-3">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-start gap-3">
            <div
              className="rounded-circle bg-light d-flex align-items-center justify-content-center"
              style={{ width: 40, height: 40 }}
            >
              <i className="bi bi-box-seam fs-5 text-muted" />
            </div>

            <div className="d-flex flex-column">
              <div className="d-flex flex-wrap align-items-center gap-2">
                <h5 className="mb-0 fw-bold">{title}</h5>

                {operationId ? (
                  <span className="badge text-bg-light border fw-semibold">
                    {labels?.id || "ID"}: {operationId}
                  </span>
                ) : (
                  <span className="badge text-bg-warning fw-semibold">
                    {labels?.noSelected || "No selected"}
                  </span>
                )}
              </div>

              <small className="text-muted">{subtitle}</small>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 align-items-center">
            <Button
              type="button"
              className="btn btn-outline-secondary d-flex align-items-center gap-2"
              label={labels?.back}
              icon={<i className="bi bi-arrow-left" />}
              onClick={onBack}
              disabled={!!loading}
            />

            {operationId && hasTxt ? (
              <OperationGlobalDetailsButton
                operationId={operationId}
                pedimento={pedimento}
                reference={reference}
                icon={<i className="bi bi-info-circle me-1" />}
              />
            ) : null}

            {onUpload && !hasTxt ? (
              <Button
                type="button"
                className="btn btn-secondary d-flex align-items-center gap-2"
                label={loading ? labels?.loading || "Loading..." : labels?.upload || "Upload"}
                icon={
                  loading ? (
                    <span className="spinner-border spinner-border-sm" />
                  ) : (
                    <i className="bi bi-cloud-arrow-up" />
                  )
                }
                onClick={onUpload}
                disabled={!!loading || !operationId}
              />
            ) : hasTxt ? (
              <span className="badge bg-success d-flex align-items-center gap-2 px-3 py-2">
                <i className="bi bi-check-circle-fill" />
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryToolbar;
