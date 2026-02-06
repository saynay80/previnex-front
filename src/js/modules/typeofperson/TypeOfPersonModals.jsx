import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("type_of_person", languageId, "labels");
const t = (key) => labels[key] || key;

const TypeOfPersonModals = {
    createEndpoint: "/type_of_person/create",
    editEndpoint: "/type_of_person/update",
    layoutEndpoint: "/type_of_person/layouts",

    createFormFields: [
        {
            label: t("name"),
            name: "name",
            id: "ot_name",
            type: "text",
            required: true,
            validationType: "onlyLetters",
            maxLength: 255,
            icon: "bi bi-tag"
        },
        {
            label: t("description"),
            name: "description",
            id: "ot_description",
            type: "textarea",
            required: true,
            validationType: "text",
            maxLength: 255,
            icon: "bi bi-card-text"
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
            maxLength: 255,
            icon: "bi bi-tag"
        },
        {
            label: t("description"),
            name: "description",
            id: "ot_description",
            type: "textarea",
            required: true,
            validationType: "text",
            maxLength: 255,
            icon: "bi bi-card-text"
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
            icon: "bi bi-toggle-on"
        },
    ],
};

export default TypeOfPersonModals;
