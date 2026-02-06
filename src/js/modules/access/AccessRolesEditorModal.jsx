import React, { useEffect, useState } from "react";
import Modal from "@/components/shared/Modal";
import CheckboxField from "@/components/shared/CheckboxField";
import SweetAlert from "@/components/sweet/SweetAlert";
import LoadingTable from "@/components/table/LoadingTable";
import apiService from "@/services/apiService";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const texts = await loadModuleJson("accesses", languageId, "routes");
const t = (key) => texts?.[key] || key;

const AccessRolesEditorModal = ({ open, onClose, route, onSaved }) => {
  const [roles, setRoles] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && route?.id) {
      (async () => {
        setLoading(true);
        try {
          const res = await apiService.post("/roles", {});
          const arr = Array.isArray(res?.data?.data) ? res.data.data : res?.data || [];
          setRoles(arr || []);
          const asignados = (route.permissions || []).map((p) => Number(p.role_id));
          setSelectedRoles(asignados.includes(1) ? asignados : [1, ...asignados]);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [open, route]);

  const handleRoleChange = (roleId, checked) => {
    if (roleId === 1) return;
    setSelectedRoles((prev) =>
      checked ? [...prev, roleId] : prev.filter((id) => id !== roleId)
    );
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const payload = {
        id: route.id,
        roles: selectedRoles.map((id) => ({ role_id: id })),
      };
      const res = await apiService.post("/routes/update-with-permissions", payload);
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
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={<>{t("edit_roles_access")} – {route?.description}</>}
      onClose={onClose}
      id="access-roles-editor-modal"
      size="modal-lg"
      hideSaveButton
      customButtons={[
        {
          label: saving ? t("saving_changes") : t("save_changes"),
          className: "btn-success d-flex align-items-center",
          icon: saving ? (
            <span className="spinner-border spinner-border-sm me-2" role="status" />
          ) : (
            <i className="bi bi-check-circle" />
          ),
          disabled: saving,
          onClick: handleSave,
        },
      ]}
    >
      {loading ? (
        <LoadingTable />
      ) : (
        <div className="d-flex flex-column gap-3">
          <label className="form-label fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-people" />
            {t("form_roles_with_access")}
          </label>
          <div className="d-flex flex-wrap gap-3 width-center">
            {roles.map((r) => {
              const idNum = Number(r.id);
              const checked = selectedRoles.includes(idNum);
              return (
                <CheckboxField
                  key={idNum}
                  name={`role_${idNum}`}
                  id={`role_${idNum}`}
                  label={r.name_es || r.name}
                  value={checked}
                  icon="bi bi-person-badge"
                  onChange={() => handleRoleChange(idNum, !checked)}
                  disabled={idNum === 1}
                />
              );
            })}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default AccessRolesEditorModal;
