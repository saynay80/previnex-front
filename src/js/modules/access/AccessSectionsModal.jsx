import React, { useEffect, useState } from "react";
import apiService from "@/services/apiService";
import Modal from "@/components/shared/Modal";
import Button from "@/components/shared/Button";
import SelectField from "@/components/shared/SelectField";
import CheckboxField from "@/components/shared/CheckboxField";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("accesses", languageId, "routes");
const t = (key) => headers?.[key] || key;

const AccessSectionsModal = ({ open, onClose, route }) => {
  const [rows, setRows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [statusId, setStatusId] = useState("");
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [perm, setPerm] = useState({ r: true, w: true, u: true, d: true });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await apiService.get(`/sections?route_id=${route.id}`);
    const arr = Array.isArray(res?.data?.data) ? res.data.data : res?.data || [];
    setRows(arr);
  };

  const loadRoles = async () => {
    const res = await apiService.get("/roles/active");
    setRoles(res?.data || []);
  };

  useEffect(() => {
    if (open && route?.id) {
      load();
      loadRoles();
    }
  }, [open, route?.id]);

  const startCreate = () => {
    setEditing(null);
    setName("");
    setStatusId("");
    setSelectedRoles([]);
    setPerm({ r: true, w: true, u: true, d: true });
  };

  const startEdit = (row) => {
    setEditing(row);
    setName(row.name || "");
    setStatusId(row.status_id || "");
    const roleIds = (row.permissions || []).map((p) => p.role_id);
    setSelectedRoles(roleIds);
    const first = row.permissions?.[0];
    setPerm({ r: !!first?.r, w: !!first?.w, u: !!first?.u, d: !!first?.d });
  };

  const handleRoleCheck = (roleId, checked) => {
    setSelectedRoles((prev) =>
      checked ? [...prev, roleId] : prev.filter((x) => x !== roleId)
    );
  };

  const save = async () => {
    setSaving(true);
    try {
      const base = { name, route_id: route.id, status_id: statusId };
      let sectionId = editing?.id;
      if (editing?.id) await apiService.post("/sections/update", { id: editing.id, ...base });
      else {
        const res = await apiService.post("/sections/create", base);
        sectionId = res?.data?.data?.id || res?.data?.id;
      }
      await apiService.post("/section-permissions/sync", {
        section_id: sectionId,
        roles: selectedRoles,
        r: !!perm.r,
        w: !!perm.w,
        u: !!perm.u,
        d: !!perm.d,
      });
      await load();
      startCreate();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={`${t("sections_of")} “${route?.name || ""}”`}
      onClose={onClose}
      onSave={null}
      id="access-sections-modal"
      size="modal-lg"
      hideSaveButton
    >
      {!editing ? (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="text-muted small">
              {rows.length} {t("sections")}
            </div>
            <Button label={t("new_section")} className="btn-primary" onClick={startCreate} />
          </div>
          <div className="table-responsive border rounded">
            <table className="table table-sm align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>{t("id")}</th>
                  <th>{t("name")}</th>
                  <th>{t("permissions")}</th>
                  <th className="text-end">{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.name}</td>
                    <td>
                      {(r.permissions || []).map((p, i) => (
                        <span key={i} className="badge text-bg-secondary me-1">
                          {t("role")} {p.role_id}: [
                          {[p.r && "r", p.w && "w", p.u && "u", p.d && "d"]
                            .filter(Boolean)
                            .join(", ")}
                          ]
                        </span>
                      ))}
                    </td>
                    <td className="text-end">
                      <Button label={t("edit")} className="btn-outline-secondary btn-sm" onClick={() => startEdit(r)} />
                    </td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-4">
                      {t("no_sections")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label">{t("section_name")}</label>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="col-12">
            <SelectField
              name="status_id"
              id="sec_status_id"
              label={t("status")}
              endpoint="/status/active"
              value={statusId}
              onChange={(field, val) => setStatusId(val)}
            />
          </div>
          <div className="col-12">
            <label className="form-label">{t("roles")}</label>
            <div className="d-flex flex-wrap gap-3">
              {roles.map((r) => (
                <CheckboxField
                  key={r.id}
                  name={`role_${r.id}`}
                  id={`role_${r.id}`}
                  label={r.name}
                  value={selectedRoles.includes(r.id)}
                  icon="bi bi-person-badge"
                  onChange={() => handleRoleCheck(r.id, !selectedRoles.includes(r.id))}
                />
              ))}
            </div>
          </div>
          <div className="col-12 d-flex flex-wrap gap-3">
            <CheckboxField name="r" id="perm_r" label={t("read")} value={perm.r} icon="bi bi-eye" onChange={(n,v)=>setPerm((p)=>({ ...p, r:v }))} />
            <CheckboxField name="w" id="perm_w" label={t("write")} value={perm.w} icon="bi bi-pencil-square" onChange={(n,v)=>setPerm((p)=>({ ...p, w:v }))} />
            <CheckboxField name="u" id="perm_u" label={t("update")} value={perm.u} icon="bi bi-arrow-repeat" onChange={(n,v)=>setPerm((p)=>({ ...p, u:v }))} />
            <CheckboxField name="d" id="perm_d" label={t("delete")} value={perm.d} icon="bi bi-trash" onChange={(n,v)=>setPerm((p)=>({ ...p, d:v }))} />
          </div>
          <div className="col-12 d-flex justify-content-end gap-2">
            <Button label={t("cancel")} className="btn-outline-secondary" onClick={startCreate} />
            <Button label={editing ? t("save_changes") : t("create_section")} className="btn-success" onClick={save} disabled={saving} />
          </div>
        </div>
      )}
    </Modal>
  );
};

export default AccessSectionsModal;
