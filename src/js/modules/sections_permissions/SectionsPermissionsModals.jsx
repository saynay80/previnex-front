import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("accesos", languageId, "sections_permissions");
const t = (key) => labels?.form?.[key] || key;

const SectionsPermissionsModals = {
    createEndpoint: "/section-permissions/create",
    editEndpoint: "/section-permissions/update",

    createFormFields: [
        {
            label: t("section_id"),
            name: "section_id",
            id: "sepe_sections_id",
            type: "select",
            endpoint: "/sections/active",
            required: true,
            validationType: "selectRequired",
            colSize: 6
        },
        {
            label: t("role_id"),
            name: "role_id",
            id: "sepe_rol_id",
            type: "select",
            endpoint: "/roles/active",
            required: true,
            validationType: "selectRequired",
            colSize: 6
        },
        {
            label: t("r"),
            name: "r",
            id: "sec_read",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: false,
            icon: "bi bi-book",
            colSize: 3
        },
        {
            label: t("w"),
            name: "w",
            id: "sec_write",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: false,
            icon: "bi bi-pencil",
            colSize: 3
        },
        {
            label: t("u"),
            name: "u",
            id: "sec_update",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: false,
            icon: "bi bi-arrow-repeat",
            colSize: 3
        },
        {
            label: t("d"),
            name: "d",
            id: "sec_delete",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: false,
            icon: "bi bi-trash",
            colSize: 3
        },
        {
            label: t("status_id"),
            name: "status_id",
            id: "sec_status_id",
            type: "select",
            endpoint: "/status/active",
            required: true,
            validationType: "selectRequired"
        },
    ],

    editFormFields: [
        {
            label: t("id"),
            name: "id",
            id: "sec_section_id",
            type: "hidden",
            required: true,
            validationType: "onlyNumbers",
            primaryKey: true
        },
        {
            label: t("section_id"),
            name: "section_id",
            id: "sepe_sections_id",
            type: "select",
            endpoint: "/sections/active",
            required: true,
            validationType: "selectRequired",
            colSize: 6
        },
        {
            label: t("role_id"),
            name: "role_id",
            id: "sepe_rol_id",
            type: "select",
            endpoint: "/roles/active",
            required: true,
            validationType: "selectRequired",
            colSize: 6
        },

        {
            label: t("r"),
            name: "r",
            id: "sepe_read",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: true,
            colSize: 3
        },
        {
            label: t("w"),
            name: "w",
            id: "sepe_write",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: true,
            colSize: 3
        },
        {
            label: t("u"),
            name: "u",
            id: "sepe_update",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: true,
            colSize: 3
        },
        {
            label: t("d"),
            name: "d",
            id: "sepe_delete",
            type: "checkbox",
            required: false,
            validationType: "checkboxRequired",
            customValue: true,
            colSize: 3
        },
        {
            label: t("status_id"),
            name: "status_id",
            id: "sec_status_id",
            type: "select",
            endpoint: "/status/active",
            required: true,
            validationType: "selectRequired"
        },
    ]
};

export default SectionsPermissionsModals;
