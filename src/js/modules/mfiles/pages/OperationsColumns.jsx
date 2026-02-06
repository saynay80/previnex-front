import RedirectButton from "@/components/global/RedirectButton";
import OperationGlobalDetailsButton from "@/modules/mfiles/components/OperationGlobalDetailsButton";

export const buildOperationsColumns = (headers = {}) => {
  const t = (key) => headers?.[key] || key;

  return [
    { Header: t("id"), accessor: "id" },

    { Header: t("pedimento_number"), accessor: "pedimento_number" },
    { Header: t("reference_number"), accessor: "reference_number" },

    { Header: t("traffic_type_id"), accessor: "traffic_type.name" },
    { Header: t("customer_id"), accessor: "customer.name" },
    { Header: t("supplier_id"), accessor: "supplier.name" },

    { Header: t("import_export_id"), accessor: "import_export.legal_name", hidden: true },
    { Header: t("type_operation_id"), accessor: "type_operation.name", hidden: true },
    { Header: t("country_id"), accessor: "country.name", hidden: true },
    { Header: t("customs_agent_id"), accessor: "customs_agent.name", hidden: true },

    {
      Header: "Documentos",
      id: "docs_summary",
      accessor: "docs_required_count",
      Cell: ({ row }) => {
        const required = Number(row?.docs_required_count ?? 0);
        const uploaded = Number(row?.docs_uploaded_count ?? 0);
        const missing = Number(row?.docs_missing_count ?? 0);
        const progress = Number(row?.docs_progress ?? 0);

        return (
          <div className="d-flex flex-column" style={{ minWidth: 170 }}>
            <div className="d-flex align-items-center justify-content-between gap-2">
              <span className="fw-semibold">
                {uploaded}/{required}
              </span>
              <span className={`badge ${missing > 0 ? "bg-danger" : "bg-success"}`}>
                {missing > 0 ? `Faltan ${missing}` : "Completo"}
              </span>
            </div>
            <div className="progress mt-2" style={{ height: 8 }}>
              <div
                className="progress-bar"
                style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
              />
            </div>
            <div className="d-flex justify-content-end">
              <span className="small text-muted mt-1">{progress}%</span>
            </div>
          </div>
        );
      },
    },

    {
      Header: t("status"),
      accessor: "status_id",
      actionType: "statusBadge",
    },

    {
      Header: t("inventory"),
      accessor: "inventory_button",
      disableSortBy: true,
      Cell: ({ row }) => {
        const id = row?.id;
        if (!id) return null;

        const hasTxt = Boolean(row?.txt);

        return (
          <div className="d-flex gap-2 align-items-center">
             {hasTxt ? (
              <OperationGlobalDetailsButton
                operationId={id}
                pedimento={row?.pedimento_number}
                reference={row?.reference_number}
                icon={<i className="bi bi-info-circle me-1" />}
              />
            ) : null}
            <RedirectButton
              label={t("inventory")}
              to="/inventory"
              icon="bi bi-box-seam"
              param={{
                operation_id: id,
                pedimento: row?.pedimento_number,
                reference: row?.reference_number,
              }}
              className="btn-sm btn-primary p-2 d-flex align-items-center gap-1"
            />

						<RedirectButton
							label={t("value_manifestation")}
							to="/value_manifestation"
							icon="bi bi-file-earmark-text"
							param={{
								operation_id: id,
								pedimento: row?.pedimento_number,
								reference: row?.reference_number,
							}}
							className="btn-sm btn-secondary p-2 d-flex align-items-center gap-1"
						/>
          </div>
        );
      },
    },

    { Header: t("created_at"), accessor: "created_at", hidden: true },
    { Header: t("registered_at"), accessor: "registered_at", hidden: true },

    { Header: t("document_id"), accessor: "document_id", hidden: true },
    { Header: t("version"), accessor: "version", hidden: true },
    { Header: t("patent"), accessor: "patent", hidden: true },

    { Header: t("customs_clearance_office_id"), accessor: "customs_clearance_office_id", hidden: true },
    { Header: t("customs_entry_exit_office_id"), accessor: "customs_entry_exit_office_id", hidden: true },

    { Header: t("operation_type_code"), accessor: "operation_type_code", hidden: true },
    { Header: t("pedimento_type_code"), accessor: "pedimento_type_code", hidden: true },

    { Header: t("exchange_rate"), accessor: "exchange_rate", hidden: true },
    { Header: t("insurance_amount"), accessor: "insurance_amount", hidden: true },
    { Header: t("freight_amount"), accessor: "freight_amount", hidden: true },
    { Header: t("packing_amount"), accessor: "packing_amount", hidden: true },
    { Header: t("other_incremental_amount"), accessor: "other_incremental_amount", hidden: true },

    { Header: t("freight_deductible"), accessor: "freight_deductible", hidden: true },
    { Header: t("insurance_deductible"), accessor: "insurance_deductible", hidden: true },
    { Header: t("loading_deductible"), accessor: "loading_deductible", hidden: true },
    { Header: t("unloading_deductible"), accessor: "unloading_deductible", hidden: true },
    { Header: t("other_deductible"), accessor: "other_deductible", hidden: true },

    { Header: t("gross_weight"), accessor: "gross_weight", hidden: true },

    { Header: t("transport_mode_exit"), accessor: "transport_mode_exit", hidden: true },
    { Header: t("transport_mode_arrival"), accessor: "transport_mode_arrival", hidden: true },
    { Header: t("transport_mode_entry_exit"), accessor: "transport_mode_entry_exit", hidden: true },

    { Header: t("origin_destination_code"), accessor: "origin_destination_code", hidden: true },

    { Header: t("reference_original"), accessor: "reference_original", hidden: true },
    { Header: t("reference_source"), accessor: "reference_source", hidden: true },

    { Header: t("electronic_validation_code"), accessor: "electronic_validation_code", hidden: true },
    { Header: t("cfdi_issuer_tax_id"), accessor: "cfdi_issuer_tax_id", hidden: true },

    { Header: t("traffic_type_id_raw"), accessor: "traffic_type_id", hidden: true },
    { Header: t("customer_id_raw"), accessor: "customer_id", hidden: true },
    { Header: t("supplier_id_raw"), accessor: "supplier_id", hidden: true },
    { Header: t("import_export_id_raw"), accessor: "import_export_id", hidden: true },
    { Header: t("customs_agent_id_raw"), accessor: "customs_agent_id", hidden: true },
    { Header: t("country_id_raw"), accessor: "country_id", hidden: true },
    { Header: t("type_operation_id_raw"), accessor: "type_operation_id", hidden: true },
    { Header: t("transport_line_id"), accessor: "transport_line_id", hidden: true },

    { Header: t("user_id"), accessor: "user_id", hidden: true },
    { Header: t("updated_at"), accessor: "updated_at", hidden: true },
  ];
};

export default buildOperationsColumns;
