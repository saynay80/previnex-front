import React from "react";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("import_export", languageId, "headers");
const t = (key) => headers[key] || key;
const formatDate = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString();
};

const get69bStatusBadgeClass = (statusId) => {
    switch (String(statusId)) {
        case "1":
            return "bg-success";
        case "2":
            return "bg-warning text-dark";
        case "3":
            return "bg-danger";
        case "4":
            return "bg-danger";
        default:
            return "bg-secondary";
    }
};

const ImportExportColumns = [
    { Header: t("id"), accessor: "id" },
    { Header: t("legal_name"), accessor: "legal_name" },
    { Header: t("tax_id"), accessor: "tax_id" },
    {Header: t("taxpayer_69b_badge") || "69B",
        accessor: "taxpayer_69b_badge",
        Cell: ({ row }) => {
            const match = row?.taxpayer69b;

            if (!match) {
                return (
                    <div className="d-flex justify-content-center">
                        <span className="badge bg-success">OK</span>
                    </div>
                );
            }

            const statusId = match?.taxpayer_69b_status_id;
            const statusName =
                match?.taxpayer_69b_status?.name_es ||
                match?.taxpayer_69b_status?.name ||
                null;

            return (
                <div className="d-flex flex-column align-items-center gap-1">
                    <span className="badge bg-danger">EN 69B</span>
                    {statusId && (
                        <span className={`badge ${get69bStatusBadgeClass(statusId)}`}>
              {statusName ? statusName : `Estatus ${statusId}`}
            </span>
                    )}
                </div>
            );
        },
    },
    { Header: t("email"), accessor: "email" },
    { Header: t("phone"), accessor: "phone" },
    { Header: t("status"), accessor: "status", actionType: "statusBadge" },
    {
        Header: t("actions"),
        accessor: "actions",
        actionType: "actions",
        actions: ["edit", "delete"],
    },
    { Header: t("curp"), accessor: "curp", hidden: true },
    { Header: t("country"), accessor: "country.name", hidden: true },
    { Header: t("type_of_person"), accessor: "type_of_person.name", hidden: true },
    { Header: t("street"), accessor: "street", hidden: true },
    { Header: t("neighborhood"), accessor: "neighborhood", hidden: true },
    { Header: t("municipality_code"), accessor: "municipality_code", hidden: true },
    { Header: t("state_code"), accessor: "state_code", hidden: true },
    {
        Header: t("taxpayer_69b_match") || "69B",
        accessor: "taxpayer_69b_match",
        hidden: true,
        Cell: ({ row }) => {
            const m = row?.taxpayer69b;
            return m
                ? <span className="badge bg-danger">COINCIDE EN 69B</span>
                : <span className="badge bg-success">SIN COINCIDENCIA</span>;
        }
    },
    {
        Header: t("taxpayer_69b_status") || "Estatus 69B",
        accessor: "taxpayer69b.taxpayer_69b_status_id",
        hidden: true,
        Cell: ({ row }) => {
            const m = row?.taxpayer69b;
            if (!m) return "-";

            const statusId = m?.taxpayer_69b_status_id;
            const statusName =m?.taxpayer_69b_status?.name;

            if (!statusId) return "-";

            return (
                <span className={`badge ${get69bStatusBadgeClass(statusId)}`}>
        {statusName ? statusName : `Estatus ${statusId}`}
      </span>
            );
        }
    },
    {
        Header: t("sat_global_official_number") || "No. oficio",
        accessor: "taxpayer69b.sat_global_official_number",
        hidden: true,
        Cell: ({ row }) =>
            row?.taxpayer69b ? (row.taxpayer69b.sat_global_official_number || "-") : "-"
    },
    {
        Header: t("presumption_number") || "No. presunción",
        accessor: "taxpayer69b.presumption_number",
        hidden: true,
        Cell: ({ row }) =>
            row?.taxpayer69b ? (row.taxpayer69b.presumption_number || "-") : "-"
    },
    {
        Header: t("presumption_date") || "Fecha presunción",
        accessor: "taxpayer69b.presumption_date",
        hidden: true,
        Cell: ({ row }) =>
            row?.taxpayer69b ? formatDate(row.taxpayer69b.presumption_date) : "-"
    },
];

export default ImportExportColumns;
