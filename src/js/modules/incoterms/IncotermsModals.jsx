import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("incoterms", languageId, "labels");
const t = (key) => labels[key] || key;

const IncotermsModals = {
    createEndpoint: "/incoterms/create",
    editEndpoint: "/incoterms/update",
    layoutEndpoint: "/incoterms/layouts",

    createFormFields: [
        {
            label: t("code"),
            name: "code",
            id: "inc_code",
            type: "text",
            required: true,
            validationType: "text",
            maxLength: 10,
            icon: "bi bi-upc"
        },
        {
            label: t("name"),
            name: "name",
            id: "inc_name",
            type: "text",
            required: true,
            validationType: "text",
            maxLength: 255,
            icon: "bi bi-tag"
        },
        {
            label: t("description"),
            name: "description",
            id: "inc_description",
            type: "textarea",
            required: false,
            validationType: "text",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("status"),
            name: "status_id",
            id: "inc_status_id",
            type: "hidden",
            endpoint: "/status/active",
            validationType: "selectRequired",
            customValue: 1,
            required: true,
        },
    ],

    editFormFields: [
        {
            label: t("id"),
            name: "id",
            id: "inc_id",
            type: "hidden",
            required: true,
            validationType: "onlyNumbers",
            primaryKey: true,
        },
        {
            label: t("code"),
            name: "code",
            id: "inc_code",
            type: "text",
            required: true,
            validationType: "text",
            maxLength: 10,
            icon: "bi bi-upc"
        },
        {
            label: t("name"),
            name: "name",
            id: "inc_name",
            type: "text",
            required: true,
            validationType: "text",
            maxLength: 255,
            icon: "bi bi-tag"
        },
        {
            label: t("description"),
            name: "description",
            id: "inc_description",
            type: "textarea",
            required: false,
            validationType: "text",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("status"),
            name: "status_id",
            id: "inc_status_id",
            type: "hidden",
            endpoint: "/status/active",
            validationType: "selectRequired",
            customValue: 1,
            required: true,
            icon: "bi bi-toggle-on"
        },
    ],
};

export default IncotermsModals;
