import buildOperationCommonFields from "./operationCommonFields";

const buildOperationEditFields = (t) => {
  const base = buildOperationCommonFields(t);

  return [
    {
      ...base.customs_entry_key_id,
      colSize: 3,
    },
    {
      ...base.pedimento_number,
      colSize: 2,
    },
    {
      ...base.reference_number,
      colSize: 2,
    },
    {
      ...base.traffic_type_id,
      colSize: 2,
    },
    {
      ...base.type_operation_id,
      colSize: 3,
    },
    {
      ...base.customer_id,
      colSize: 3,
    },
    {
      ...base.import_export_id,
      colSize: 3,
    },
    {
      name: "customs_clearance_office_id",
      label: t("customs_clearance_office"),
      type: "select",
      required: false,
      colSize: 6,
      sourceKey: "customsOffices",
      optionValue: "id",
      optionLabel: "name",
      validationType: "selectRequired",
    },
    {
      name: "country_id",
      label: t("country"),
      type: "select",
      required: false,
      colSize: 3,
      sourceKey: "countries",
      optionValue: "id",
      optionLabel: "name",
      validationType: "selectRequired",
    },
    {
      name: "customs_entry_exit_office_id",
      label: t("customs_entry_exit_office"),
      type: "select",
      required: false,
      colSize: 6,
      sourceKey: "customsOffices",
      optionValue: "id",
      optionLabel: "name",
      validationType: "selectRequired",
    },
    {
      name: "customs_agent_id",
      label: t("customs_agent"),
      type: "select",
      required: false,
      colSize: 3,
      sourceKey: "customsAgents",
      optionValue: "id",
      optionLabel: "name",
      validationType: "selectRequired",
    },
    {
      name: "transport_line_id",
      label: t("transport_line"),
      type: "select",
      required: false,
      colSize: 3,
      sourceKey: "transportLines",
      optionValue: "id",
      optionLabel: "name",
      validationType: "selectRequired",
    },
    {
      name: "supplier_id",
      label: t("supplier"),
      type: "select",
      required: false,
      colSize: 3,
      sourceKey: "suppliers",
      optionValue: "id",
      optionLabel: "name",
      validationType: "selectRequired",
    },
    {
      name: "operation_status_id",
      label: t("operation_status"),
      type: "select",
      required: false,
      colSize: 3,
      sourceKey: "operationStatuses",
      optionValue: "id",
      optionLabel: "name",
      validationType: "selectRequired",
    },
    {
      ...base.status_id,
    },
  ];
};

export default buildOperationEditFields;
