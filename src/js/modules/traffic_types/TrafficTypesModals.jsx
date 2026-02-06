import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("traffic_type", languageId, "labels");
const t = (key) => labels[key] || key;

const TrafficTypesModals = {
    createEndpoint: "/traffic-types/create",
    editEndpoint: "/traffic-types/update",
    layoutEndpoint: "/traffic-types/layouts",

    createFormFields: [
        {
            label: t("name"),
            name: "name",
            id: "traffic_name",
            type: "text",
            required: true,
            validationType: "onlyLetters",
        },
        {
            label: t("description"),
            name: "description",
            id: "traffic_description",
            type: "textarea",
            required: true,
            validationType: "text",
        },
        {
            label: t("status"),
            name: "status_id",
            id: "traffic_status_id",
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
            id: "traffic_id",
            type: "hidden",
            required: true,
            validationType: "onlyNumbers",
            primaryKey: true,
        },
        {
            label: t("name"),
            name: "name",
            id: "traffic_name",
            type: "text",
            required: true,
            validationType: "onlyLetters",
        },
        {
            label: t("description"),
            name: "description",
            id: "traffic_description",
            type: "textarea",
            required: true,
            validationType: "text",
        },
        {
            label: t("status"),
            name: "status_id",
            id: "traffic_status_id",
            type: "hidden",
            endpoint: "/status/active",
            validationType: "selectRequired",
            customValue: 1,
            required: true,
        },
    ],
};

export default TrafficTypesModals;
