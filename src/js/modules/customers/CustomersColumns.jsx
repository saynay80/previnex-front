import React from "react";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("customers", languageId, "headers");
const t = (key) => headers[key] || key;

const formatDate = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString();
};

const normalizeTaxpayer69b = (taxpayer69b) => {
    if (!taxpayer69b) return null;
    if (Array.isArray(taxpayer69b)) return taxpayer69b.length ? taxpayer69b[0] : null;
    if (typeof taxpayer69b === "object") return taxpayer69b;
    return null;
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

const CustomersColumns = [

    { Header: t("id"), accessor: "id" },
    { Header: t("name"), accessor: "name" },
    { Header: t("rfc"), accessor: "rfc" },
    {
        Header: t("taxpayer_69b_badge") || "69B",
        accessor: "taxpayer_69b_badge",
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);

            if (!m) {
                return (
                    <div className="d-flex justify-content-center">
                        <span className="badge bg-success">OK</span>
                    </div>
                );
            }

            const statusId = m?.taxpayer_69b_status_id;
            const statusName =
                m?.taxpayer_69b_status?.name_es ||
                m?.taxpayer_69b_status?.name ||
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
    { Header: t("phone"), accessor: "phone" },
    { Header: t("email"), accessor: "email" },
    { Header: t("type_of_person"), accessor: "type_of_person.name" },
    { Header: t("status"), accessor: "status", actionType: "statusBadge" },

    {
        Header: t("actions"),
        accessor: "actions",
        actionType: "actions",
        actions: ["edit", "delete"],
    },
    { Header: t("tax_address"), accessor: "tax_address", hidden: true },

    {
        Header: t("created_at"),
        accessor: "created_at",
        hidden: true,
        Cell: ({ value }) => formatDate(value),
    },
    {
        Header: t("updated_at"),
        accessor: "updated_at",
        hidden: true,
        Cell: ({ value }) => formatDate(value),
    },
    {
        Header: t("taxpayer_69b_match") || "69B",
        accessor: "taxpayer_69b_match",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            return m ? (
                <span className="badge bg-danger">COINCIDE EN 69B</span>
            ) : (
                <span className="badge bg-success">SIN COINCIDENCIA</span>
            );
        },
    },
    {
        Header: t("taxpayer_69b_status") || "Estatus 69B",
        accessor: "taxpayer_69b_status",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            if (!m) return "-";

            const statusId = m?.taxpayer_69b_status_id;
            const statusName =
                m?.taxpayer_69b_status?.name_es ||
                m?.taxpayer_69b_status?.name ||
                null;

            if (!statusId) return "-";

            return (
                <span className={`badge ${get69bStatusBadgeClass(statusId)}`}>
          {statusName ? statusName : `Estatus ${statusId}`}
        </span>
            );
        },
    },
    {
        Header: t("taxpayer_69b_tax_id") || "RFC 69B",
        accessor: "taxpayer69b.tax_id",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            return m?.tax_id || "-";
        },
    },
    {
        Header: t("taxpayer_69b_name") || "Nombre 69B",
        accessor: "taxpayer69b.name",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            return m?.name || "-";
        },
    },
    {
        Header: t("sat_global_official_number") || "No. oficio",
        accessor: "taxpayer69b.sat_global_official_number",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            return m?.sat_global_official_number || "-";
        },
    },
    {
        Header: t("sat_global_official_date") || "Fecha oficio",
        accessor: "taxpayer69b.sat_global_official_date",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            return m ? formatDate(m?.sat_global_official_date) : "-";
        },
    },
    {
        Header: t("presumption_number") || "No. presunción",
        accessor: "taxpayer69b.presumption_number",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            return m?.presumption_number || "-";
        },
    },
    {
        Header: t("presumption_date") || "Fecha presunción",
        accessor: "taxpayer69b.presumption_date",
        hidden: true,
        Cell: ({ row }) => {
            const m = normalizeTaxpayer69b(row?.taxpayer69b);
            return m ? formatDate(m?.presumption_date) : "-";
        },
    },
];

export default CustomersColumns;
