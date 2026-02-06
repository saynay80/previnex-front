import buildOperationCommonFields from "./operationCommonFields";
  const organization = JSON.parse(localStorage.getItem("panel_nav_v1")) || '';
const buildOperationCreateFields = (t) => {
  const base = buildOperationCommonFields(t);

  return [
    {
      ...base.reference_number,
      label: t("guide_number"),
      colSize: 6,
      icon: "bi bi-qr-code-scan",
    },
    {
      ...base.pedimento_number,
      label: t("pedimento_number"),
      colSize: 6,
      icon: "bi bi-receipt",
    },
    {
      ...base.traffic_type_id,
      colSize: 6,
      icon: "bi bi-diagram-3",
    },
    {
      ...base.type_operation_id,
      colSize: 6,
      icon: "bi bi-arrow-left-right",
    },
    {
      ...base.customer_id,
      colSize: 6,
      icon: "bi bi-building",
    },
    {
      ...base.import_export_id,
      colSize: 6,
      icon: "bi bi-box-arrow-in-right",
    },
    {
      ...base.customs_entry_key_id,
      colSize: 12,
      icon: "bi bi-key",
    },
    {
      ...base.status_id,
      customValue: 1,
    },
    {
      id: "organization_id",
      name: "organization_id",
      label: t("organization"),
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      customValue: organization.selection.organization.id,
    },
    {
      id: "business_unit_id",
      name: "business_unit_id",
      label: t("business_unit_id"),
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      customValue: organization.selection.businessUnit.id,
    },
    {
      id: "branch_id",
      name: "branch_id",
      label: t("branch"),
      type: "hidden",
      required: true,
      validationType: "onlyNumbers",
      customValue: organization.selection.branch.id,
    },
  ];
};

export default buildOperationCreateFields;
