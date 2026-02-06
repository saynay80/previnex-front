import React, { useEffect, useState } from "react";
import Modal from "@/components/shared/Modal";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import LoadingTable from "@/components/table/LoadingTable";
import CheckboxField from "@/components/shared/CheckboxField";
import InputField from "@/components/shared/InputField";
import SearchHtml from "@/components/search/SearchHtml";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const texts = await loadModuleJson("accesses", languageId, "sections");
const t = (key) => texts?.[key] || key;

const AccessSectionsManagerModal = ({ open, onClose, route }) => {
  const [rows, setRows] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editingLoading, setEditingLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [newSectionDescription, setNewSectionDescription] = useState("");
  const [newPermissions, setNewPermissions] = useState({});
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiService.get(`/sections/route/${route.id}`);
      const data = Array.isArray(res?.data?.data) ? res.data.data : res?.data;
      setRows(data || []);
      const r = await apiService.post("/roles", {});
      const rolesList = Array.isArray(r?.data?.data) ? r.data.data : r?.data || [];
      setRoles(rolesList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && route?.id) load();
  }, [open, route?.id]);

  const handleEdit = async (section) => {
    setEditingLoading(true);
    try {
      const perms = roles.map((role) => {
        const f = (section.permissions || []).find((p) => +p.role_id === +role.id);
        const b = (v) => v === true || v === 1 || v === "1";
        if (+role.id === 1) {
          return {
            id: f?.id || null,
            section_id: section.id,
            role_id: 1,
            role,
            r: true,
            w: true,
            u: true,
            d: true,
            disabled: true,
          };
        }
        return {
          id: f?.id || null,
          section_id: section.id,
          role_id: role.id,
          role,
          r: f ? b(f.r) : false,
          w: f ? b(f.w) : false,
          u: f ? b(f.u) : false,
          d: f ? b(f.d) : false,
        };
      });
      setEditing({ ...section, permissions: perms });
    } finally {
      setEditingLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editing || saving) return;
    setSaving(true);
    try {
      const res = await apiService.post("/sections/section-permissions/multiple", {
        permissions: editing.permissions.map((p) => ({
          id: p.id || null,
          section_id: editing.id,
          role_id: p.role_id,
          r: p.role_id === 1 ? true : !!p.r,
          w: p.role_id === 1 ? true : !!p.w,
          u: p.role_id === 1 ? true : !!p.u,
          d: p.role_id === 1 ? true : !!p.d,
        })),
      });
      const ok = res?.status === true || res?.data?.status === true;
      if (ok) {
        SweetAlert("success", { title: t("saved"), text: t("permissions_saved") });
        await load();
        setEditing(null);
      } else {
        SweetAlert("error", { title: t("error"), text: res?.data?.message || res?.message || t("not_saved") });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddSection = async () => {
    if (!newSectionName.trim() || saving) {
      if (!newSectionName.trim()) {
        SweetAlert("error", { title: t("error"), text: t("must_enter_name") });
      }
      return;
    }
    const rolesData = roles
      .map((role) => {
        if (+role.id === 1) return { role_id: 1, r: true, w: true, u: true, d: true };
        const perms = newPermissions[role.id] || {};
        return {
          role_id: role.id,
          r: perms.r || false,
          w: perms.w || false,
          u: perms.u || false,
          d: perms.d || false,
        };
      })
      .filter((p) => p.role_id === 1 || p.r || p.w || p.u || p.d);

    if (!rolesData.length) {
      SweetAlert("error", { title: t("error"), text: t("must_select_permission") });
      return;
    }

    setSaving(true);
    try {
      const res = await apiService.post("/sections/store-with-permissions", {
        name: newSectionName,
        description: newSectionDescription,
        route_id: route.id,
        status_id: 1,
        roles: rolesData,
      });
      const ok = res?.status === true || res?.data?.status === true;

      if (ok) {
        SweetAlert("success", { title: t("saved"), text: t("section_created") });
        setAdding(false);
        setNewSectionName("");
        setNewSectionDescription("");
        setNewPermissions({});
        await load();
      } else {
        SweetAlert("error", { title: t("error"), text: res?.data?.message || res?.message || t("not_saved") });
      }
    } finally {
      setSaving(false);
    }
  };

  const permissionLabels = {
    r: { label: t("read"), icon: "bi bi-eye", color: "bg-success" },
    w: { label: t("write"), icon: "bi bi-pencil-square", color: "bg-primary" },
    u: { label: t("update"), icon: "bi bi-arrow-repeat", color: "bg-warning" },
    d: { label: t("delete"), icon: "bi bi-trash", color: "bg-danger" },
  };

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderPermBadge = (permObj) => (
    <div className="d-flex align-items-center">
      {Object.entries(permissionLabels)
        .filter(([k]) => permObj[k] == 1 || permObj[k] === true || permObj[k] === "1")
        .map(([k, v]) => (
          <span
            key={`${permObj.id || permObj.role_id}_${k}`}
            className={`badge rounded-circle ${v.color} text-white me-2 d-inline-flex align-items-center justify-content-center`}
            style={{ width: "34px", height: "34px", fontSize: "16px" }}
            title={v.label}
          >
            <i className={v.icon}></i>
          </span>
        ))}
    </div>
  );

  const buildAllRolesForSection = (section) => {
    const map = {};
    (section.permissions || []).forEach((p) => {
      map[+p.role_id] = p;
    });
    return roles.map((role) => {
      const base = map[+role.id];
      if (+role.id === 1) {
        return {
          id: base?.id || null,
          section_id: section.id,
          role_id: 1,
          role,
          r: true,
          w: true,
          u: true,
          d: true,
        };
      }
      return (
        base || {
          id: null,
          section_id: section.id,
          role_id: role.id,
          r: 0,
          w: 0,
          u: 0,
          d: 0,
          role,
        }
      );
    });
  };

  const getCustomButtons = () => {
    if (editing) {
      return [
        {
          label: t("cancel"),
          className: "btn-outline-secondary",
          icon: <i className="bi bi-x-circle" />,
          onClick: () => setEditing(null),
          disabled: saving,
        },
        {
          label: saving ? t("saving") : t("save"),
          className: "btn-success",
          icon: saving ? (
            <span className="spinner-border spinner-border-sm me-2" role="status" />
          ) : (
            <i className="bi bi-check-circle" />
          ),
          disabled: saving,
          onClick: handleSaveEdit,
        },
      ];
    }
    if (adding) {
      return [
        {
          label: t("cancel"),
          className: "btn-outline-secondary",
          icon: <i className="bi bi-x-circle" />,
          onClick: () => setAdding(false),
          disabled: saving,
        },
        {
          label: saving ? t("saving") : t("save"),
          className: "btn-success",
          icon: saving ? (
            <span className="spinner-border spinner-border-sm me-2" role="status" />
          ) : (
            <i className="bi bi-check-circle" />
          ),
          disabled: saving,
          onClick: handleAddSection,
        },
      ];
    }
    return [];
  };

  return (
    <Modal
      title={
        editing
          ? `${t("edit_permissions_of")} ${editing.name}`
          : adding
          ? `${t("add_section_to")} "${route?.name}"`
          : `${t("sections_of")} "${route?.name || ""}"`
      }
      onClose={onClose}
      id="sections-manager"
      size={editing || adding ? "modal-lg" : "modal-xl"}
      hideSaveButton
      customButtons={getCustomButtons()}
    >
      <div className="container-fluid px-3">
        <div className="mx-auto" style={{ maxWidth: 1100 }}>
          {loading ? (
            <LoadingTable />
          ) : editing ? (
            editingLoading ? (
              <LoadingTable />
            ) : (
              <div className="d-flex flex-column gap-4" style={{ maxHeight: "60vh", overflowY: "auto" }}>
                <div className="p-2">
                  <SearchHtml containerId="permissions-container" itemSelector="#permissions-container > .perm-item" />
                </div>
                <div id="permissions-container">
                  {editing.permissions.map((perm, i) => (
                    <div key={i} className="p-2 perm-item">
                      <div
                        className="mx-auto mb-3 px-3 py-2 br-5 text-center fw-semibold d-inline-flex align-items-center gap-2 w-100 mt-4"
                        style={{ border: "1px solid #e5e7eb", background: "#f8f9fa" }}
                      >
                        <i className="bi bi-person-badge"></i>
                        <span style={{ letterSpacing: ".3px" }}>{perm.role.name_es || perm.role.name}</span>
                      </div>
                      <div className="d-flex justify-content-center flex-wrap gap-3">
                        {Object.entries(permissionLabels).map(([k, v]) => (
                          <CheckboxField
                            key={k}
                            name={`${perm.role_id}_${k}`}
                            id={`${perm.role_id}_${k}`}
                            label={v.label}
                            icon={v.icon}
                            value={perm.role_id === 1 ? true : !!perm[k]}
                            disabled={perm.role_id === 1}
                            onChange={() =>
                              setEditing((prev) => ({
                                ...prev,
                                permissions: prev.permissions.map((p) => {
                                  if (p.role_id !== perm.role_id) return p;
                                  const newVal = !p[k];
                                  let updated = { ...p, [k]: newVal };
                                  if (k !== "r" && newVal) {
                                    updated.r = true;
                                  }
                                  if (k === "r" && !newVal) {
                                    updated = { ...updated, r: false, w: false, u: false, d: false };
                                  }
                                  return updated;
                                }),
                              }))
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : adding ? (
            <div className="d-flex flex-column gap-4 m-4 p-4" style={{ maxHeight: "60vh", overflowY: "auto" }}>
              <InputField
                type="text"
                name="section_description"
                id="section_description"
                label={t("section_name")}
                value={newSectionDescription}
                onChange={(e) => setNewSectionDescription(e.target.value)}
                placeholder={t("enter_section_name")}
              />
              <InputField
                type="text"
                name="section_name"
                id="section_name"
                label={t("section")}
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                placeholder={t("enter_section")}
              />

              {roles.map((role) => (
                <div key={role.id} className="px-2">
                  <div
                    className="mx-auto mb-2 px-3 py-2 br-5 text-center fw-semibold d-inline-flex align-items-center gap-2 w-100"
                    style={{ border: "1px solid #e5e7eb", background: "#f8f9fa" }}
                  >
                    <i className="bi bi-person-badge"></i>
                    <span style={{ letterSpacing: ".3px" }}>{role.name_es || role.name}</span>
                  </div>
                  <div className="d-flex justify-content-center flex-wrap gap-3">
                    {Object.entries(permissionLabels).map(([k, v]) => (
                      <CheckboxField
                        key={k}
                        name={`new_${role.id}_${k}`}
                        id={`new_${role.id}_${k}`}
                        label={v.label}
                        icon={v.icon}
                        value={+role.id === 1 ? true : !!newPermissions[role.id]?.[k]}
                        disabled={+role.id === 1}
                        onChange={() =>
                          setNewPermissions((prev) => {
                            const current = prev[role.id] || {};
                            let updated = { ...current, [k]: !current[k] };
                            if (k !== "r" && updated[k]) {
                              updated.r = true;
                            }
                            if (k === "r" && !updated[k]) {
                              updated = { r: false, w: false, u: false, d: false };
                            }
                            return { ...prev, [role.id]: updated };
                          })
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ maxHeight: "70vh", overflowY: "auto" }}>
              <div className="d-flex justify-content-between mb-3">
                <div className="flex-grow-1 me-2">
                  <SearchHtml containerId="sections-table-wrapper" itemSelector="tbody tr.section-row" />
                </div>
                <button className="btn btn-primary d-flex align-items-center gap-2" onClick={() => setAdding(true)}>
                  <i className="bi bi-plus-circle"></i> {t("add_section")}
                </button>
              </div>
              <div className="table-responsive border rounded" id="sections-table-wrapper">
                <table className="table table-sm align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: 60 }}></th>
                      <th>{t("id")}</th>
                      <th>{t("description")}</th>
                      <th>{t("name")}</th>
                      <th>{t("permissions")}</th>
                      <th className="text-end">{t("actions")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, idx) => {
                      const previewPerms = (r.permissions || []).slice(0, 2);
                      const hiddenCount = Math.max(0, (r.permissions || []).length - 2);
                      const isOpen = !!expanded[r.id];
                      return (
                        <React.Fragment key={r.id}>
                          <tr
                            className="section-row"
                            style={{
                              background: idx % 2 === 0 ? "#fcfcfd" : "#ffffff",
                              borderBottom: "1px solid #f0f1f3",
                            }}
                          >
                            <td>
                              <button
                                type="button"
                                className="btn btn-light btn-sm d-inline-flex align-items-center"
                                onClick={() => toggleExpand(r.id)}
                                title={isOpen ? t("hide_details") : t("show_details")}
                              >
                                <i className={isOpen ? "bi bi-dash-circle" : "bi bi-plus-circle"}></i>
                              </button>
                            </td>
                            <td>{r.id}</td>
                            <td>{r.description}</td>
                            <td>{r.name}</td>
                            <td>
                              <div className="d-flex flex-column gap-2">
                                {previewPerms.map((p) => (
                                  <div key={p.id} className="d-flex align-items-center gap-2 flex-wrap">
                                    <span className="badge bg-secondary txt-white">
                                      <i className="bi bi-person-square me-1"></i>{" "}
                                      {p.role?.name_es || p.role?.name || `Rol #${p.role_id}`}
                                    </span>
                                    {renderPermBadge(p)}
                                  </div>
                                ))}
                                {hiddenCount > 0 && (
                                  <span className="badge bg-light text-muted border">
                                    +{hiddenCount} {t("more")}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="text-end">
                              <button
                                className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
                                onClick={() => handleEdit(r)}
                              >
                                <i className="bi bi-pencil"></i> {t("edit")}
                              </button>
                            </td>
                          </tr>

                          {isOpen && (
                            <tr>
                              <td colSpan={5} style={{ background: "#f8fafc" }}>
                                <div className="p-3">
                                  <div className="fw-semibold mb-2 d-flex align-items-center gap-2">
                                    <i className="bi bi-people"></i> {t("all_roles_details")}
                                  </div>
                                  <div className="row g-2">
                                    {buildAllRolesForSection(r).map((p) => (
                                      <div key={`${p.role_id}_${p.id || "none"}`} className="col-12 col-md-6">
                                        <div className="border rounded p-2 d-flex align-items-center justify-content-between">
                                          <div className="d-flex align-items-center gap-2">
                                            <span className="badge bg-secondary text-white">
                                              <i className="bi bi-person-square me-1"></i>{" "}
                                              {p.role?.name_es || p.role?.name || `Rol #${p.role_id}`}
                                            </span>
                                          </div>
                                          <div className="d-flex align-items-center">
                                            {Object.entries(permissionLabels).map(([k, v]) => {
                                              const active = p.role_id === 1 ? true : (p[k] == 1 || p[k] === true || p[k] === "1");
                                              return (
                                                <span
                                                  key={`${p.role_id}_${k}`}
                                                  className={`badge rounded-circle ${
                                                    active ? v.color : "bg-light text-muted border"
                                                  } me-1 d-inline-flex align-items-center justify-content-center`}
                                                  style={{ width: "30px", height: "30px", fontSize: "14px" }}
                                                  title={v.label}
                                                >
                                                  <i className={v.icon}></i>
                                                </span>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                    {!rows.length && (
                      <tr>
                        <td colSpan="5" className="text-center text-muted py-4">
                          {t("no_sections")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default AccessSectionsManagerModal;
