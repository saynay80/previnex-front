import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("operation_status", languageId, "labels");
const t = (key) => labels[key] || key;

const OperationStatusModals = {
    createEndpoint: "/operation-status/create",
    editEndpoint: "/operation-status/update",
    layoutEndpoint: "/operation-status/layouts",

    createFormFields: [
        {
            label: t("name"),
            name: "name",
            id: "ot_name",
            type: "text",
            required: true,
            validationType: "onlyLetters",
        },
        {
            label: t("description"),
            name: "description",
            id: "ot_description",
            type: "textarea",
            required: true,
            validationType: "text",
        },
        {
            label: t("status"),
            name: "status_id",
            id: "ot_status_id",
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
            id: "ot_id",
            type: "hidden",
            required: true,
            validationType: "onlyNumbers",
            primaryKey: true,
        },
        {
            label: t("name"),
            name: "name",
            id: "ot_name",
            type: "text",
            required: true,
            validationType: "onlyLetters",
        },
        {
            label: t("description"),
            name: "description",
            id: "ot_description",
            type: "textarea",
            required: true,
            validationType: "text",
        },
        {
            label: t("status"),
            name: "status_id",
            id: "ot_status_id",
            type: "hidden",
            endpoint: "/status/active",
            validationType: "selectRequired",
            customValue: 1,
            required: true,
        },
    ],
};

export default OperationStatusModals;
