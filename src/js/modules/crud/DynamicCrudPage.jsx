import React, {useMemo, useState, useEffect, useCallback, useRef} from "react";
import Table from "@/components/table/Table";
import useTableData from "@/hooks/global/useTableData";
import Card from "@/components/shared/Card";
import Modal from "@/components/shared/Modal";
import DynamicEditForm from "@/components/forms/DynamicEditForm";
import Button from "@/components/shared/Button";
import ChangeStatusButton from "@/components/status/ChangeStatusButton";
import SweetAlert from "@/components/sweet/SweetAlert";
import apiService from "@/services/apiService";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import ExcelUploadModal from "@/utils/ExcelUploadModal";
import { generateExcelTemplate } from "@/utils/excelTemplate";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";

const getValueByPath = (obj, path) => {
  return path?.split(".").reduce((acc, key) => acc && acc[key], obj);
};

const groupByNestedKeys = (data, formFields) => {
  const grouped = {};
  formFields.forEach(({ name, group }) => {
    let value = data[name];
    if (value === "true") value = true;
    if (value === "false") value = false;
    if (group) {
      const levels = group.split(".");
      let current = grouped;
      for (let i = 0; i < levels.length; i++) {
        const level = levels[i];
        if (!current[level]) current[level] = {};
        if (i === levels.length - 1) {
          const key = name.replace(/^.*_/, "");
          current[level][key] = value;
        } else {
          current = current[level];
        }
      }
    } else {
      grouped[name] = value;
    }
  });
  return grouped;
};

const parseCompositeFields = (data, fields) => {
  const parsed = { ...data };
  fields.forEach(field => {
    if (field.type === "composite" && data[field.name] && typeof field.parse === "function") {
      const parts = field.parse(data[field.name]);
      field.subFields.forEach((sub, idx) => {
        parsed[sub.name] = parts[idx] || "";
      });
    }
  });
  return parsed;
};

const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  try {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  } catch (error) {
    return "";
  }
};

const formatDateForBackend = (dateString) => {
  if (!dateString) return "";
  try {
    if (dateString.includes("T")) {
      return dateString;
    }
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return date.toISOString();
  } catch (error) {
    return "";
  }
};

const processDateFields = (data, formFields, operation = "input") => {
  if (!data || !formFields) return data;
  const processedData = { ...data };
  const formatFunction = operation === "input" ? formatDateForInput : formatDateForBackend;
  formFields.forEach(field => {
    if (field.type === "date" && processedData[field.name] !== undefined) {
      processedData[field.name] = formatFunction(processedData[field.name]);
    }
  });
  return processedData;
};

const DynamicCrudPage = ({
  title,
  endpoint,
  columns = [],
  firstLoadSpinnerOnly = false,
  createFormFields,
  editFormFields,
  createEndpoint,
  editEndpoint,
  renderAfterForm,
  sectionName = null,
  permissions = {},
  cardMarginTop = "mt-5",
  modalSize = "",
  refresh = null,
  customActionButton = null,
  onlySubmitFormFields = false,
  onlySubmitEditedFields = false,
  extractModalFieldsOnly = false,
  formatter = null,
  deleteAllImagesHandler = null,
  onInputChangeFormatter = null,
  excelUpload = null,
  keepOriginalActions = false,
  passwordUpdateModal = null
}) => {
  const {
    data,
    loading,
    error: tableError,
    currentPage,
    perPage,
    totalPages,
    searchQuery,
    setCurrentPage,
    setPerPage,
    setSearchQuery,
    handleStatusChange,
    fetchData
  } = useTableData(endpoint);

  const hasExcelUpload = !!excelUpload;
  const excelModuleKey = excelUpload?.moduleKey || title.toLowerCase().replace(/\s+/g, "_");
  const excelMassiveEndpoint = excelUpload?.bulkCreateEndpoint || null;
  const excelExamples = excelUpload?.jsonExample || null;

  const hasLoadedOnceRef = useRef(false);
  useEffect(() => {
    if (!loading) hasLoadedOnceRef.current = true;
  }, [loading]);

  const uiLoading = firstLoadSpinnerOnly
    ? (!hasLoadedOnceRef.current && loading)
    : loading;

  const [selectedData, setSelectedData] = useState(null);
  const [originalData, setOriginalData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("edit");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedUserForPassword, setSelectedUserForPassword] = useState(null);
  const [expandedRows, setExpandedRows] = useState([]);
  const [expandedCells, setExpandedCells] = useState({});
  const [texts, setTexts] = useState(null);
  const [validationState, setValidationState] = useState({ isValid: true, hasInvalidFields: false });
  const [showExcelModal, setShowExcelModal] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("table", languageId);
      setTexts(json.table);
    })();
  }, []);

  useEffect(() => {
    if (refresh !== null) {
      fetchData();
    }
  }, [refresh]);

  const handleEditClick = (row) => {
    if (!editFormFields) return;
    const parsedRow = parseCompositeFields(row, editFormFields);
    const formattedRow = processDateFields(parsedRow, editFormFields, "input");
    if (extractModalFieldsOnly) {
      const minimalData = {};
      editFormFields.forEach(field => {
        minimalData[field.name] = formattedRow[field.name] ?? "";
      });
      setSelectedData(minimalData);
      setOriginalData(minimalData);
    } else {
      setSelectedData(formattedRow);
      setOriginalData(formattedRow);
    }
    setModalMode("edit");
    setShowModal(true);
  };

  const handleUpdatePasswordClick = (row) => {
    setSelectedUserForPassword({
      id: row.id,
      name: row.name,
      username: row.username
    });
    setShowPasswordModal(true);
  };

  const toggleExpand = (id) => {
    setExpandedRows((prev) =>
      prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
    );
  };

  const handleDoubleClick = (rowId, accessor) => {
    const key = `${rowId}-${accessor}`;
    setExpandedCells((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleCreateClick = () => {
    if (!createFormFields) return;
    let initialData = {};
    createFormFields.forEach(field => {
      initialData[field.name] = field.customValue !== undefined ? field.customValue : "";
    });
    initialData = parseCompositeFields(initialData, createFormFields);
    const formattedData = processDateFields(initialData, createFormFields, "input");
    setSelectedData(formattedData);
    setOriginalData(formattedData);
    setModalMode("create");
    setShowModal(true);
  };

  const handleInputChange = (name, value) => {
    setSelectedData((prev) => {
      let updated = { ...prev, [name]: value };
      if (modalMode === "create" && typeof onInputChangeFormatter === "function") {
        updated = onInputChangeFormatter(updated);
      }
      return updated;
    });
  };

  const handleValidationChange = useCallback((validation) => {
    setValidationState(validation);
  }, []);

  const handleSave = async () => {
    if (saving) return;
    if (validationState.hasInvalidFields) {
      SweetAlert("error", {
        title: "Error de validación",
        text: "Por favor, corrija los errores en el formulario antes de guardar. Verifique que todos los campos requeridos estén completos y que el formato del email sea correcto.",
      });
      return;
    }
    setSaving(true);
    const formEndpoint = modalMode === "edit"
      ? `${editEndpoint}/${selectedData.id || ""}`
      : createEndpoint;
    try {
      const method = modalMode === "edit" ? "put" : "post";
      let payload = selectedData;
      const formFields = modalMode === "edit" ? editFormFields : createFormFields;
      if (onlySubmitEditedFields && modalMode === "edit") {
        payload = {};
        formFields.forEach(field => {
          if (field.type === "composite") {
            if (selectedData[field.name] !== originalData[field.name]) {
              payload[field.name] = selectedData[field.name];
            }
          } else {
            if (selectedData[field.name] !== originalData[field.name]) {
              payload[field.name] = selectedData[field.name];
            }
          }
        });
      } else if (onlySubmitFormFields) {
        payload = {};
        formFields.forEach(field => {
          if (field.type === "composite") {
            payload[field.name] = selectedData[field.name];
          } else {
            payload[field.name] = selectedData[field.name];
          }
        });
      }
      payload = processDateFields(payload, formFields, "backend");
      if (typeof formatter === "function") {
        payload = formatter(payload);
      } else {
        payload = groupByNestedKeys(payload, formFields);
      }
      const response = await apiService[method](formEndpoint, payload);
      if (!response.status) {
        if (response.errors && Object.keys(response.errors).length > 0) {
          const errorMessages = Object.values(response.errors).flat().join("\n");
          SweetAlert("error", {
            title: texts?.errors?.validation,
            text: errorMessages,
          });
        } else {
          SweetAlert("error", {
            title: "Error",
            text: response.message || texts?.errors?.generic,
          });
        }
        return;
      }
      SweetAlert("success", {
        title: modalMode === "edit" ? texts?.success.updated : texts?.success.created,
        text: "",
      });
      setShowModal(false);
      fetchData();
    } catch (err) {
      SweetAlert("error", {
        title: texts?.errors.unexpected || "Oops!",
        text: err.message || texts?.errors.generic,
      });
    } finally {
      setSaving(false);
    }
  };

  const hasActionsColumn = columns.some(col => col.accessor === "actions" && (col.actionType === "actions" || typeof col.Cell === "function"));

  const tableColumns = useMemo(() => {
    const visibleCols = [];
    const hiddenCols = columns.filter(col => col.hidden && col.accessor !== "actions");
    if (hiddenCols.length > 0) {
      visibleCols.push({
        Header: "",
        accessor: "expand",
        disableSortBy: true,
        Cell: ({ row }) => {
          const isExpanded = expandedRows.includes(row.original.id);
          return (
            <Button
              label=""
              onClick={() => toggleExpand(row.original.id)}
              className="btn-sm btn-primary d-flex align-items-center justify-content-center"
              icon={<i className={`bi ${isExpanded ? "bi-chevron-up" : "bi-chevron-down"}`} />}
            />
          );
        }
      });
    }
    columns.filter(col => col.accessor !== "actions" && !col.hidden).forEach(col => {
      visibleCols.push({
        ...col,
        Cell: ({ row }) => {
          const value = getValueByPath(row.original, col.accessor);
          const key = `${row.original.id}-${col.accessor}`;
          const isExpandable = typeof value === "string" && value.length > 200;
          const isExpanded = expandedCells[key];

          return col.Cell
            ? col.Cell({ value, row: row.original })
            : (
              <div style={{display: "flex", alignItems: "flex-start", maxWidth: "500px"}}>
                <div
                  className={isExpandable && !isExpanded ? "clamp-text" : ""}
                  style={{
                    flex: 1,
                    whiteSpace: "normal",
                    wordBreak: "break-word",
                    textAlign: "justify",
                    marginRight: "8px"
                  }}
                >
                  {value ?? "-"}
                </div>
                {isExpandable && (
                  <div
                    onClick={() => handleDoubleClick(row.original.id, col.accessor)}
                    className="expand-btn btn-primary full-center"
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      backgroundColor: "var(--primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                      transition: "transform 0.2s",
                      flexShrink: 0
                    }}
                  >
                    <i className={`bi ${isExpanded ? "bi-chevron-up" : "bi-chevron-down"}`}/>
                  </div>
                )}
              </div>
            );
        }
      });
    });
    if (hasActionsColumn) {
      const actionsColumn = columns.find(col => col.accessor === "actions");
      if ((sectionName && (permissions.d || permissions.u)) || sectionName == null) {
        visibleCols.push({
          Header: texts?.actions.options || "Options",
          accessor: "actions",
          Cell: ({row}) => {
            const actions = actionsColumn.actions || [];
            return (
              <div className="d-flex gap-2 justify-content-center">
                {actions.includes("edit") && row.original.status_id == "1" && ((sectionName && permissions.u) || sectionName == null) && (
                  <Button
                    label=""
                    onClick={() => handleEditClick(row.original)}
                    className="btn-warning d-flex align-items-center gap-2"
                    icon={<i className="bi bi-pencil-square"/>}
                  />
                )}
                {actions.includes("updatePassword") && row.original.status_id == "1" && ((sectionName && permissions.u) || sectionName == null) && (
                  <Button
                    label=""
                    onClick={() => handleUpdatePasswordClick(row.original)}
                    className="btn-info d-flex align-items-center gap-2"
                    icon={<i className="bi bi-key-fill"/>}
                    title="Actualizar contraseña"
                  />
                )}
                {actions.includes("deleteAllImages") && deleteAllImagesHandler && ((sectionName && permissions.d) || sectionName == null) && (
                  <Button
                    label=""
                    className="btn btn-danger d-flex align-items-center"
                    onClick={() => deleteAllImagesHandler(row.original.id, row.original.product?.sku)}
                    icon={<i className="bi bi-trash2-fill" />}
                    title="Eliminar todas las imágenes"
                  />
                )}
                {actions.includes("delete") && ((sectionName && permissions.d) || sectionName == null) && (
                  <ChangeStatusButton
                    id={row.original.id}
                    status={{ id: row.original.status_id }}
                    endpoint={endpoint}
                    onStatusChanged={() => handleStatusChange(row.original.id)}
                  />
                )}
              </div>
            );
          }
        });
      }
    }
    return visibleCols;
  }, [columns, hasActionsColumn, expandedRows, expandedCells, texts]);

  if (!texts) return null;

  return (
    <div className="container-fluid">
      <Card width="col-md-6 col-lg-10 br-5 w-100" className={cardMarginTop}>
        {tableError && <div className="alert alert-danger text-center">{tableError}</div>}
        <Table
          id={`${title.toLowerCase()}-table`}
          columns={tableColumns}
          data={data}
          loading={uiLoading}
          perPage={perPage}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          setPerPage={setPerPage}
          totalPages={totalPages}
          onStatusChange={handleStatusChange}
          endpoint={endpoint}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          actionButton={
            customActionButton
              ? (
                <div className="d-flex gap-2">
                  {keepOriginalActions &&
                    createFormFields &&
                    ((sectionName && permissions.w) || sectionName == null) && (
                      <Button
                        label={texts.actions.add}
                        onClick={handleCreateClick}
                        className="btn-primary d-flex align-items-center gap-2 br-10"
                        icon={<i className="bi bi-plus-circle" />}
                      />
                    )
                  }
                  {customActionButton(fetchData)}
                  {keepOriginalActions &&
                    hasExcelUpload &&
                    excelMassiveEndpoint &&
                    ((sectionName && permissions.w) || sectionName == null) && (
                      <>
                        <Button
                          label=""
                          onClick={() => setShowExcelModal(true)}
                          className="btn-outline-primary d-flex align-items-center gap-2 br-10"
                          icon={<i className="bi bi-upload" />}
                        />
                        <Button
                          label=""
                          onClick={async () => {
                            await generateExcelTemplate(
                              createFormFields,
                              excelModuleKey,
                              `layout_${excelModuleKey}.xlsx`,
                              excelExamples
                            );
                          }}
                          className="btn-outline-secondary d-flex align-items-center gap-2 br-10"
                          icon={<i className="bi bi-filetype-xlsx" />}
                        />
                      </>
                    )
                  }
                </div>
              )
              : createFormFields &&
                ((sectionName && permissions.w) || sectionName == null) && (
                  <div className="d-flex gap-2">
                    <Button
                      label={texts.actions.add}
                      onClick={handleCreateClick}
                      className="btn-primary d-flex align-items-center gap-2 br-10"
                      icon={<i className="bi bi-plus-circle" />}
                    />
                    {hasExcelUpload && excelMassiveEndpoint && (
                      <>
                        <Button
                          label=""
                          onClick={() => setShowExcelModal(true)}
                          className="btn-warning d-flex align-items-center gap-2 br-10"
                          icon={<i className="bi bi-upload" />}
                        />
                        <Button
                          label=""
                          onClick={async () => {
                            await generateExcelTemplate(
                              createFormFields,
                              excelModuleKey,
                              `layout_${excelModuleKey}.xlsx`,
                              excelExamples
                            );
                          }}
                          className="btn-secondary d-flex align-items-center gap-2 br-10"
                          icon={<i className="bi bi-download" />}
                        />
                      </>
                    )}
                  </div>
                )
          }
          renderExpandedRow={(row) => {
            const hiddenCols = columns.filter(col => col.hidden && col.accessor !== "actions");
            if (!expandedRows.includes(row.original.id)) return null;

            return (
              <tr>
                <td colSpan={tableColumns.length} className="p-0 border-0">
                  <div
                    className="w-100 p-3"
                    style={{
                      background: "#f7f8fa",
                      borderBottomLeftRadius: "12px",
                      borderBottomRightRadius: "12px"
                    }}
                  >
                    <div className="row g-3">
                      {hiddenCols.map((col, i) => {
                        const key = `${row.original.id}-${col.accessor}`;
                        const value = getValueByPath(row.original, col.accessor);

                        return (
                          <div key={i} className="col-12 col-sm-6 col-md-4 col-lg-3">
                            <div
                              className="rounded-3 shadow-sm border h-100 p-3 d-flex flex-column"
                              style={{
                                background: "#ffffff",
                                transition: "0.2s ease"
                              }}
                            >
                              <div
                                className="fw-semibold text-muted small mb-1 text-truncate"
                                style={{ letterSpacing: "0.2px" }}
                              >
                                {col.Header}
                              </div>

                              <div
                                onDoubleClick={() =>
                                  handleDoubleClick(row.original.id, col.accessor)
                                }
                                className={!expandedCells[key] ? "clamp-text" : ""}
                                style={{
                                  wordBreak: "break-word",
                                  fontSize: "0.92rem",
                                  lineHeight: "1.35"
                                }}
                              >
                                {col.Cell ? col.Cell({ value, row: row.original }) : (value ?? "-")}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </td>
              </tr>
            );
          }}
        />
      </Card>

      {showModal && (
        <Modal
          title={
            <span className="d-flex align-items-center gap-2">
              {modalMode === "edit" ? (
                <i className="bi bi-pen"></i>
              ) : (
                <i className="bi bi-patch-plus"></i>
              )}
              <span>{title}</span>
            </span>
          }
          size={modalSize}
          onClose={() => !saving && setShowModal(false)}
          onSave={handleSave}
          hideSaveButton={true}
          customButtons={[
            {
              label: saving ? (texts?.actions?.processing || "Procesando...") : (texts?.save || "Guardar"),
              type: "submit",
              className: `btn-success d-flex align-items-center ${saving ? "disabled" : ""}`,
              icon: saving ? <i className="bi bi-arrow-repeat spinner"></i> : <i className="bi bi-save"></i>,
              disabled: saving,
              onClick: handleSave
            }
          ]}
          closeOnOutsideClick={!saving}
        >
          <DynamicEditForm
            formMode={modalMode}
            fields={modalMode === "edit" ? editFormFields : createFormFields}
            data={selectedData}
            onChange={handleInputChange}
            onValidationChange={handleValidationChange}
            disabled={saving}
          />
          {typeof renderAfterForm === "function" && (
            <div className="mt-3">
              {renderAfterForm({ selectedData, modalMode, disabled: saving })}
            </div>
          )}
        </Modal>
      )}

      {hasExcelUpload && excelMassiveEndpoint && showExcelModal && (
        <Modal
          title={`${title}`}
          size="modal-lg"
          onClose={() => setShowExcelModal(false)}
          onSave={null}
        >
          <ExcelUploadModal
            moduleKey={excelModuleKey}
            fields={createFormFields}
            createEndpoint={excelMassiveEndpoint}
            onImported={fetchData}
            onClose={() => setShowExcelModal(false)}
            jsonExample={excelExamples}
          />
        </Modal>
      )}

      {passwordUpdateModal && showPasswordModal && selectedUserForPassword && (
        <DynamicSmartForm
          mode="modal"
          formMode="edit"
          title={
            <span className="d-flex align-items-center gap-2">
              <i className="bi bi-key-fill"></i>
              <span>Actualizar Contraseña - {selectedUserForPassword.name}</span>
            </span>
          }
          fields={passwordUpdateModal.fields}
          endpointSave={`${passwordUpdateModal.updateEndpoint}/${selectedUserForPassword.id}/password`}
          method="put"
          submitMode="all"
          modalSize={passwordUpdateModal?.modalSize || "modal-md"}
          hideSaveIf={passwordUpdateModal?.hideSaveIf}
          sectionName={sectionName}
          permissions={permissions}
          beforeSubmit={(data) => {
            if ((data.password || "") !== (data.password_confirmation || "")) {
              SweetAlert("error", {
                title: "Error",
                text: "Las contraseñas no coinciden"
              });
              return false;
            }
            return true;
          }}
          onSubmitSuccess={() => {
            setShowPasswordModal(false);
            setSelectedUserForPassword(null);
            fetchData();
          }}
          onClose={() => {
            setShowPasswordModal(false);
            setSelectedUserForPassword(null);
          }}
          initialData={{
            password: "",
            password_confirmation: "",
            __userInfo: selectedUserForPassword
          }}
        />
      )}
    </div>
  );
};

export default DynamicCrudPage;
