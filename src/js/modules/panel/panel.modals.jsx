import React, { useMemo, useState } from "react";
import Modal from "@/components/shared/Modal";
import DynamicEditForm from "@/components/forms/DynamicEditForm";
import SelectField from "@/components/shared/SelectField";
import SweetAlert from "@/components/sweet/SweetAlert";
import apiService from "@/services/apiService";

import OrganizationsModals from "@/modules/organization/OrganizationsModals";
import BusinessUnitsModals from "@/modules/business_units/BusinessUnitsModals";
import BranchModals from "@/modules/branches/BranchModals";

const defaultT = (t, path, fallback) => (typeof t === "function" ? t(path, fallback) : fallback);

const buildErrorText = (t, res, fallbackKey, fallbackMsg) => {
  if (!res || res.status === undefined) {
    return defaultT(t, fallbackKey, fallbackMsg);
  }

  const base = res.message || defaultT(t, fallbackKey, fallbackMsg);

  if (res.errors && typeof res.errors === "object") {
    const lines = [];
    Object.values(res.errors).forEach((val) => {
      if (Array.isArray(val)) {
        val.forEach((msg) => {
          if (msg) lines.push(`• ${msg}`);
        });
      } else if (typeof val === "string") {
        lines.push(`• ${val}`);
      }
    });
    if (lines.length) {
      return `${base}\n\n${lines.join("\n")}`;
    }
  }

  return base;
};

const getHiddenDefaults = (fields) => {
  const d = {};
  fields.forEach((f) => {
    if (f.type === "hidden") {
      if (typeof f.customValue !== "undefined") d[f.name] = f.customValue;
      else if (typeof f.defaultValue !== "undefined") d[f.name] = f.defaultValue;
    }
  });
  return d;
};

export const OrganizationCreateModal = ({ t, onClose, onCreated }) => {
  const [formData, setFormData] = useState({});
  const [validationState, setValidationState] = useState({ isValid: true, hasInvalidFields: false });
  const [saving, setSaving] = useState(false);

  const hiddenDefaults = useMemo(
    () => getHiddenDefaults(OrganizationsModals.createFormFields),
    []
  );

  const handleSave = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (saving) return;

    if (validationState.hasInvalidFields || !validationState.isValid) {
      await SweetAlert("error", {
        title: defaultT(t, "alerts.validation_title", "Error de validación"),
        text: defaultT(
          t,
          "alerts.validation_text",
          "Por favor corrige los errores del formulario antes de guardar."
        ),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = { ...hiddenDefaults, ...formData };
      const res = await apiService.post(OrganizationsModals.createEndpoint, payload);

      if (!res || res.status === false) {
        const text = buildErrorText(
          t,
          res,
          "alerts.organization_create_error",
          "Error al crear la organización."
        );
        await SweetAlert("error", { text });
        return;
      }

      const created = res?.data?.data || res?.data || res;
      const id = created?.id;

      if (id && onCreated) await onCreated(id);

      await SweetAlert("success", {
        text: defaultT(t, "alerts.organization_created", "Organización creada correctamente."),
      });
      onClose();
    } catch (error) {
      await SweetAlert("error", {
        text:
          error?.message ||
          defaultT(t, "alerts.organization_create_error", "Error al crear la organización."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-buildings" />
          <span>{defaultT(t, "texts.create_organization", "Crear organización")}</span>
        </span>
      }
      size="modal-lg"
      onClose={() => !saving && onClose()}
      onSave={handleSave}
      hideSaveButton={true}
      customButtons={[
        {
          label: saving
            ? defaultT(t, "texts.processing", "Procesando...")
            : defaultT(t, "texts.save", "Guardar"),
          type: "submit",
          className: `btn-success d-flex align-items-center ${saving ? "disabled" : ""}`,
          icon: saving ? <i className="bi bi-arrow-repeat spinner" /> : <i className="bi bi-save" />,
          disabled: saving,
          onClick: handleSave,
        },
      ]}
      closeOnOutsideClick={!saving}
    >
      <DynamicEditForm
        formMode="create"
        fields={OrganizationsModals.createFormFields}
        data={formData}
        onChange={(name, value) => setFormData((p) => ({ ...p, [name]: value }))}
        onValidationChange={(v) => setValidationState(v)}
        disabled={saving}
      />
    </Modal>
  );
};

export const BusinessUnitCreateModal = ({ t, onClose, onCreated }) => {
  const [formData, setFormData] = useState({});
  const [validationState, setValidationState] = useState({ isValid: true, hasInvalidFields: false });
  const [saving, setSaving] = useState(false);

  const hiddenDefaults = useMemo(
    () => getHiddenDefaults(BusinessUnitsModals.createFormFields),
    []
  );

  const handleSave = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (saving) return;

    if (validationState.hasInvalidFields || !validationState.isValid) {
      await SweetAlert("error", {
        title: defaultT(t, "alerts.validation_title", "Error de validación"),
        text: defaultT(
          t,
          "alerts.validation_text",
          "Por favor corrige los errores del formulario antes de guardar."
        ),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = { ...hiddenDefaults, ...formData };
      const res = await apiService.post(BusinessUnitsModals.createEndpoint, payload);

      if (!res || res.status === false) {
        const text = buildErrorText(
          t,
          res,
          "alerts.business_unit_create_error",
          "Error al crear la unidad de negocio."
        );
        await SweetAlert("error", { text });
        return;
      }

      const created = res?.data?.data || res?.data || res;
      const id = created?.id;

      if (id && onCreated) await onCreated(id);

      await SweetAlert("success", {
        text: defaultT(
          t,
          "alerts.business_unit_created",
          "Unidad de negocio creada correctamente."
        ),
      });
      onClose();
    } catch (error) {
      await SweetAlert("error", {
        text:
          error?.message ||
          defaultT(t, "alerts.business_unit_create_error", "Error al crear la unidad de negocio."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-diagram-3" />
          <span>{defaultT(t, "texts.create_business_unit", "Crear unidad de negocio")}</span>
        </span>
      }
      size="modal-lg"
      onClose={() => !saving && onClose()}
      onSave={handleSave}
      hideSaveButton={true}
      customButtons={[
        {
          label: saving
            ? defaultT(t, "texts.processing", "Procesando...")
            : defaultT(t, "texts.save", "Guardar"),
          type: "submit",
          className: `btn-success d-flex align-items-center ${saving ? "disabled" : ""}`,
          icon: saving ? <i className="bi bi-arrow-repeat spinner" /> : <i className="bi bi-save" />,
          disabled: saving,
          onClick: handleSave,
        },
      ]}
      closeOnOutsideClick={!saving}
    >
      <DynamicEditForm
        formMode="create"
        fields={BusinessUnitsModals.createFormFields}
        data={formData}
        onChange={(name, value) => setFormData((p) => ({ ...p, [name]: value }))}
        onValidationChange={(v) => setValidationState(v)}
        disabled={saving}
      />
    </Modal>
  );
};

export const BranchCreateModal = ({ t, onClose, onCreated }) => {
  const [formData, setFormData] = useState({});
  const [validationState, setValidationState] = useState({ isValid: true, hasInvalidFields: false });
  const [saving, setSaving] = useState(false);

  const hiddenDefaults = useMemo(
    () => getHiddenDefaults(BranchModals.createFormFields),
    []
  );

  const handleSave = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (saving) return;

    if (validationState.hasInvalidFields || !validationState.isValid) {
      await SweetAlert("error", {
        title: defaultT(t, "alerts.validation_title", "Error de validación"),
        text: defaultT(
          t,
          "alerts.validation_text",
          "Por favor corrige los errores del formulario antes de guardar."
        ),
      });
      return;
    }

    setSaving(true);
    try {
      const payload = { ...hiddenDefaults, ...formData };
      const res = await apiService.post(BranchModals.createEndpoint, payload);

      if (!res || res.status === false) {
        const text = buildErrorText(
          t,
          res,
          "alerts.branch_create_error",
          "Error al crear la sucursal."
        );
        await SweetAlert("error", { text });
        return;
      }

      const created = res?.data?.data || res?.data || res;
      const id = created?.id;

      if (id && onCreated) await onCreated(id);

      await SweetAlert("success", {
        text: defaultT(t, "alerts.branch_created", "Sucursal creada correctamente."),
      });
      onClose();
    } catch (error) {
      await SweetAlert("error", {
        text:
          error?.message ||
          defaultT(t, "alerts.branch_create_error", "Error al crear la sucursal."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-building" />
          <span>{defaultT(t, "texts.create_branch", "Crear sucursal")}</span>
        </span>
      }
      size="modal-lg"
      onClose={() => !saving && onClose()}
      onSave={handleSave}
      hideSaveButton={true}
      customButtons={[
        {
          label: saving
            ? defaultT(t, "texts.processing", "Procesando...")
            : defaultT(t, "texts.save", "Guardar"),
          type: "submit",
          className: `btn-success d-flex align-items-center ${saving ? "disabled" : ""}`,
          icon: saving ? <i className="bi bi-arrow-repeat spinner" /> : <i className="bi bi-save" />,
          disabled: saving,
          onClick: handleSave,
        },
      ]}
      closeOnOutsideClick={!saving}
    >
      <DynamicEditForm
        formMode="create"
        fields={BranchModals.createFormFields}
        data={formData}
        onChange={(name, value) => setFormData((p) => ({ ...p, [name]: value }))}
        onValidationChange={(v) => setValidationState(v)}
        disabled={saving}
      />
    </Modal>
  );
};

export const ImportBusinessUnitModal = ({ t, onClose, organizationId, onAttach }) => {
  const [selectedId, setSelectedId] = useState("");
  const [saving, setSaving] = useState(false);

  const endpoint = useMemo(() => {
    if (!organizationId) return null;
    return "/organization/business-units/available";
  }, [organizationId]);

  const payload = useMemo(() => {
    if (!organizationId) return null;
    return { organization_id: organizationId };
  }, [organizationId]);

  const handleAttachClick = async () => {
    if (!selectedId || saving) return;
    setSaving(true);
    try {
      await onAttach(selectedId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-box-arrow-in-down" />
          <span>{defaultT(t, "texts.import_business_unit", "Importar unidad de negocio")}</span>
        </span>
      }
      onClose={() => !saving && onClose()}
      hideSaveButton={true}
      size="modal-md"
      customButtons={[
        {
          label: saving
            ? defaultT(t, "texts.linking", "Vinculando...")
            : defaultT(t, "texts.attach", "Vincular"),
          className: `btn-success d-flex align-items-center ${saving ? "disabled" : ""}`,
          icon: saving ? <i className="bi bi-arrow-repeat spinner" /> : <i className="bi bi-check-lg" />,
          disabled: !selectedId || saving,
          onClick: handleAttachClick,
        },
      ]}
      closeOnOutsideClick={!saving}
    >
      <div className="row">
        <SelectField
          name="available_business_unit_id"
          id="available_business_unit_id"
          label={defaultT(t, "labels.available_business_units", "Unidades disponibles")}
          endpoint={endpoint}
          method="POST"
          payload={payload}
          value={selectedId}
          onChange={(n, v) => setSelectedId(v)}
          disabled={!organizationId}
        />
      </div>
    </Modal>
  );
};

export const ImportBranchModal = ({ t, onClose, organizationId, businessUnitId, onAttach }) => {
  const [selectedId, setSelectedId] = useState("");
  const [saving, setSaving] = useState(false);

  const endpoint = useMemo(() => {
    if (!organizationId || !businessUnitId) return null;
    return "/branches/available-by-organization-unit";
  }, [organizationId, businessUnitId]);

  const payload = useMemo(() => {
    if (!organizationId || !businessUnitId) return null;
    return { organization_id: organizationId, business_unit_id: businessUnitId };
  }, [organizationId, businessUnitId]);

  const handleAttachClick = async () => {
    if (!selectedId || saving) return;
    setSaving(true);
    try {
      await onAttach(selectedId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={
        <span className="d-flex align-items-center gap-2">
          <i className="bi bi-box-arrow-in-down" />
          <span>{defaultT(t, "texts.import_branch", "Importar sucursal")}</span>
        </span>
      }
      onClose={() => !saving && onClose()}
      hideSaveButton={true}
      size="modal-md"
      customButtons={[
        {
          label: saving
            ? defaultT(t, "texts.linking", "Vinculando...")
            : defaultT(t, "texts.attach", "Vincular"),
          className: `btn-success d-flex align-items-center ${saving ? "disabled" : ""}`,
          icon: saving ? <i className="bi bi-arrow-repeat spinner" /> : <i className="bi bi-check-lg" />,
          disabled: !selectedId || saving,
          onClick: handleAttachClick,
        },
      ]}
      closeOnOutsideClick={!saving}
    >
      <div className="mb-3">
        <SelectField
          name="available_branch_id"
          id="available_branch_id"
          label={defaultT(t, "labels.available_branches", "Sucursales disponibles")}
          endpoint={endpoint}
          method="POST"
          payload={payload}
          value={selectedId}
          onChange={(n, v) => setSelectedId(v)}
          disabled={!organizationId || !businessUnitId}
        />
      </div>
    </Modal>
  );
};
