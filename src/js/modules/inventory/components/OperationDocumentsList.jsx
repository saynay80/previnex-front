import Button from "@/components/shared/Button.jsx";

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
            <div className="d-flex justify-content-center py-5">
                <div className="text-center">
                    <div className="spinner-border" role="status" />
                    <div className="text-muted small mt-2">Cargando…</div>
                </div>
            </div>
        );
    }

    if (!rows || rows.length === 0) {
        return (
            <div className="text-center py-5">
                <div
                    className="mx-auto mb-2 d-flex align-items-center justify-content-center rounded-circle bg-light border"
                    style={{ width: 54, height: 54 }}
                >
                    <i className="bi bi-folder2-open text-muted fs-4" />
                </div>
                <div className="text-muted small">{texts.empty_list}</div>
            </div>
        );
    }

    return (
        <>

            <div className="doc-grid">
                {rows.map((row) => {
                    const uploaded = Number(row.uploaded ?? 0) === 1;
                    const doc = row.document || null;
                    const fileExt = doc?.extension || "";
                    const icon = getFileIconClass(fileExt);

                    return (
                        <div key={row.id} className="doc-card">
                            <div
                                className="doc-accent"
                                style={{ background: uploaded ? "#198754" : "#dc3545" }}
                            />

                            <div className="doc-card__top">
                                <div className="d-flex align-items-start justify-content-between gap-2">
                                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                        <div className="doc-title text-truncate">{row.name}</div>
                                        {row.description ? (
                                            <div className="doc-desc">{row.description}</div>
                                        ) : (
                                            <div className="doc-desc">{uploaded ? "Documento cargado." : "Documento pendiente."}</div>
                                        )}
                                    </div>

                                    <div className="d-flex flex-column align-items-end gap-2">
                                        {row.is_required && (
                                            <span className="doc-chip doc-chip--req">
                        {texts.required}
                      </span>
                                        )}
                                        <span
                                            className={`doc-chip ${uploaded ? "doc-chip--ok" : "doc-chip--bad"}`}
                                        >
                      {uploaded ? texts.completed : texts.pending}
                    </span>
                                    </div>
                                </div>

                                <div className="doc-filebox">
                                    {doc ? (
                                        <div className="d-flex align-items-center gap-3">
                                            <div
                                                className="d-flex align-items-center justify-content-center rounded-4 bg-white border flex-shrink-0"
                                                style={{ width: 52, height: 52 }}
                                            >
                                                <i className={`bi ${icon} fs-3`} />
                                            </div>

                                            <div className="doc-filemeta">
                                                <div className="doc-filename text-truncate">
                                                    {doc.name ? `${doc.name}.${doc.extension}` : doc.extension}
                                                </div>

                                                <div className="d-flex align-items-center gap-2 mt-1">
                                                    {fileExt ? (
                                                        <span className="badge bg-white text-dark border">
                              {fileExt.toUpperCase()}
                            </span>
                                                    ) : null}
                                                    <span className="doc-sub">
                            {uploaded ? "Listo para consulta" : "Requiere carga"}
                          </span>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="d-flex align-items-center gap-2 text-muted small">
                                            <i className="bi bi-exclamation-circle" />
                                            <span>{texts.pending}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="doc-actions">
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
                                        className={uploaded ? "btn-warning btn-sm" : "btn-success btn-sm"}
                                        icon={<i className="bi bi-cloud-arrow-up" />}
                                        onClick={() => onUploadClick(row)}
                                    />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
};

export default OperationDocumentsList;
