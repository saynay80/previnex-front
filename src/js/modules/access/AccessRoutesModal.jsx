import React, { useEffect, useState } from "react";
import apiService from "@/services/apiService";
import Modal from "@/components/shared/Modal";
import CheckboxField from "@/components/shared/CheckboxField";
import SweetAlert from "@/components/sweet/SweetAlert";
import InputField from "@/components/shared/InputField";
import LoadingTable from "@/components/table/LoadingTable";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const texts = await loadModuleJson("accesses", languageId, "routes");
const t = (key) => texts?.[key] || key;

const AccessRoutesModal = ({ open, onClose, initial, onSaved }) => {
  const [name, setName] = useState(initial?.name || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState(() => {
    const initialRoles = initial?.permissions?.map((p) => Number(p.role_id)) || [];
    return initialRoles.includes(1) ? initialRoles : [1, ...initialRoles];
  });
  const [saving, setSaving] = useState(false);
  const [valid, setValid] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);

  const isEdit = !!initial?.id;

  useEffect(() => {
    if (open) {
      (async () => {
        setLoadingRoles(true);
        try {
          const res = await apiService.post("/roles", {});
          const arr = Array.isArray(res?.data?.data) ? res.data.data : res?.data || [];
          setRoles(arr || []);
        } finally {
          setLoadingRoles(false);
        }
      })();
    }
  }, [open]);

  useEffect(() => {
    setValid(name.trim() !== "" && description.trim() !== "" && selectedRoles.length > 0);
  }, [name, description, selectedRoles]);


  const handleRoleChange = (roleId, checked) => {
    if (roleId === 1) return;
    setSelectedRoles((prev) =>
      checked ? [...prev, roleId] : prev.filter((id) => id !== roleId)
    );
  };

  const handleSave = async () => {
    if (!valid || saving) return;
    setSaving(true);
    try {
        const payload = {
          name,
          description,
          status_id: 1,
          roles: selectedRoles.map((id) => ({ role_id: id })),
        };


      const res = isEdit
        ? await apiService.post("/routes/update-with-permissions", { id: initial.id, ...payload })
        : await apiService.post("/routes/store-with-permissions", payload);

      const ok = res?.status === true || res?.data?.status === true;
      if (ok) {
        SweetAlert("success", {
          title: t("success_title"),
          text: res?.data?.message || res?.message || t("success_text"),
        });
        onSaved && onSaved();
        onClose();
      } else {
        SweetAlert("error", {
          title: t("error_title"),
          text: res?.data?.message || res?.message || t("error_text"),
        });
      }
    } catch (err) {
      SweetAlert("error", {
        title: t("error_title"),
        text: err?.message || t("unexpected_error"),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        isEdit ? (
          <>
            <i className="bi bi-pencil-square me-2" />
            {t("edit_route")}: {initial?.name}
          </>
        ) : (
          <>
            <i className="bi bi-plus-circle me-2" />
            {t("new_route")}
          </>
        )
      }
      onClose={onClose}
      id="access-routes-modal"
      size="modal-lg"
      hideSaveButton
      customButtons={[
        {
          label: saving
            ? (isEdit ? t("saving_changes") : t("creating"))
            : (isEdit ? t("save_changes") : t("create_route")),
          className: "btn-success",
          icon: saving ? (
            <span className="spinner-border spinner-border-sm me-2" role="status" />
          ) : (
            isEdit ? <i className="bi bi-check-circle" /> : <i className="bi bi-plus-circle" />
          ),
          disabled: !valid || saving,
          onClick: handleSave,
        },
      ]}
    >
      {loadingRoles ? (
        <LoadingTable />
      ) : (
        <div className="row g-3">
          <div className="col-12">
            <InputField
              type="text"
              name="route_description"
              label={t("form_route_name")}
              id="route_description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("form_route_placeholder")}
            />
          </div>
         <div className="col-12">
            <InputField
              type="text"
              name="route_name"
              label={t("form_route_description")}
              id="route_name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("form_route-description_placeholder")}
            />
          </div>
         
          <div className="col-12">
            <label className="form-label fw-bold d-flex align-items-center gap-2">
              <i className="bi bi-people" />
              {t("form_roles_with_access")}
            </label>
            <div className="d-flex flex-wrap gap-3 align-items-center width-center w-100">
              {roles.map((r) => {
                const idNum = Number(r.id);
                return (
                  <CheckboxField
                    key={idNum}
                    name={`role_${idNum}`}
                    id={`role_${idNum}`}
                    label={r.name_es || r.name}
                    value={selectedRoles.includes(idNum) || idNum === 1}
                    icon="bi bi-person-badge"
                    onChange={() => handleRoleChange(idNum, !selectedRoles.includes(idNum))}
                    disabled={idNum === 1}
                  />
                );
              })}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default AccessRoutesModal;
