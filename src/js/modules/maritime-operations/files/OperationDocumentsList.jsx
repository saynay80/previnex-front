import Button from "@/components/shared/Button";

const getFileIconClass = (extension) => {
  const ext = (extension || "").toLowerCase();
  if (ext === "pdf") return "bi-filetype-pdf text-danger";
  if (ext === "doc" || ext === "docx") return "bi-filetype-doc text-primary";
  if (ext === "xls" || ext === "xlsx") return "bi-filetype-xls text-success";
  if (ext === "zip" || ext === "rar") return "bi-file-earmark-zip text-warning";
  return "bi-file-earmark-text text-secondary";
};

const OperationDocumentsList = ({
  rows,
  loading,
  canEdit,
  texts,
  onUploadClick,
  onPreviewClick,
  onDownloadClick,
  onDeleteClick,
}) => {
  if (loading) {
    return (
      <div className="d-flex justify-content-center py-4">
        <div className="spinner-border" role="status" />
      </div>
    );
  }

  if (!rows || rows.length === 0) {
    return <div className="text-muted small">{texts.empty_list}</div>;
  }

  return (
    <div className="d-flex flex-column gap-3">
      {rows.map((row) => {
        const uploaded = Number(row.uploaded ?? 0) === 1;
        const doc = row.document || null;
        const fileExt = doc?.extension || "";
        const icon = getFileIconClass(fileExt);

        return (
          <div
            key={row.id}
            className="p-3 bg-white rounded-4 shadow-sm d-flex flex-column flex-md-row justify-content-between gap-3"
            style={{
              borderLeft: `5px solid ${uploaded ? "#198754" : "#dc3545"}`,
            }}
          >
            <div className="flex-grow-1">
              <div className="d-flex align-items-center gap-2 mb-1">
                <span className="fw-semibold">{row.name}</span>
                {row.is_required && (
                  <span className="text-danger small fw-semibold">
                    {texts.required}
                  </span>
                )}
              </div>

              {row.description && (
                <div className="text-muted small mb-2">
                  {row.description}
                </div>
              )}

              {doc ? (
                <div className="d-flex align-items-center gap-3 mt-1 small">
                  <div
                    className="rounded-3 bg-light d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 46, height: 46 }}
                  >
                    <i className={`bi ${icon} fs-4`} />
                  </div>
                  <div className="d-flex flex-column">
                    <span className="fw-semibold text-truncate">
                      {doc.name ? `${doc.name}.${doc.extension}` : doc.extension}
                    </span>
                    {fileExt && (
                      <span className="text-muted" style={{ fontSize: 11 }}>
                        {fileExt.toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-muted small mt-1">{texts.pending}</div>
              )}
            </div>

            <div className="d-flex flex-column align-items-md-end gap-2">
              <span
                className={`px-3 py-1 rounded-pill small text-white fw-semibold ${
                  uploaded ? "bg-success" : "bg-danger"
                }`}
                style={{ minWidth: 130, textAlign: "center" }}
              >
                {uploaded ? texts.completed : texts.pending}
              </span>

              <div className="d-flex gap-2 flex-wrap justify-content-start justify-content-md-end">
                {uploaded && doc && (
                  <>
                    <Button
                      label={texts.view}
                      className="btn-outline-secondary btn-sm"
                      icon={<i className="bi bi-eye" />}
                      onClick={() =>
                        onPreviewClick(doc, row.name || doc.name || texts.view)
                      }
                    />
                    <Button
                      label={texts.download}
                      className="btn-outline-primary btn-sm"
                      icon={<i className="bi bi-download" />}
                      onClick={() => onDownloadClick(row)}
                    />
                  </>
                )}

                {uploaded && canEdit && (
                  <Button
                    label={texts.delete || "Eliminar"}
                    className="btn-outline-danger btn-sm"
                    icon={<i className="bi bi-trash" />}
                    onClick={() => onDeleteClick(row)}
                  />
                )}

                {canEdit && (
                  <Button
                    label={uploaded ? texts.replace : texts.upload}
                    className={
                      uploaded ? "btn-warning btn-sm" : "btn-success btn-sm"
                    }
                    icon={<i className="bi bi-cloud-arrow-up" />}
                    onClick={() => onUploadClick(row)}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OperationDocumentsList;
