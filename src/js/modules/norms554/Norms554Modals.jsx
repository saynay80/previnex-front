import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("norms554", languageId, "labels");
const t = (key) => labels[key] || key;

const Norms554Modals = {
    createEndpoint: "/norms554/create",
    editEndpoint: "/norms554/update",
    layoutEndpoint: "/norms554/layouts",

    createFormFields: [
        {
            label: t("norm_key"),
            name: "norm_key",
            id: "norm_key",
            type: "text",
            required: true,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-key"
        },
        {
            label: t("complement_1"),
            name: "complement_1",
            id: "complement_1",
            type: "text",
            required: true,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("complement_2"),
            name: "complement_2",
            id: "complement_2",
            type: "text",
            required: false,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("complement_3"),
            name: "complement_3",
            id: "complement_3",
            type: "text",
            required: false,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("status"),
            name: "status_id",
            id: "status_id",
            endpoint: "/status/active",
            validationType: "selectRequired",
            type: "hidden",
            customValue: 1,
            required: true
        }
    ],

    editFormFields: [
        {
            label: t("id"),
            name: "id",
            id: "id",
            type: "hidden",
            required: true,
            validationType: "onlyNumbers",
            primaryKey: true
        },
        {
            label: t("norm_key"),
            name: "norm_key",
            id: "norm_key",
            type: "text",
            required: true,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-key"
        },
        {
            label: t("complement_1"),
            name: "complement_1",
            id: "complement_1",
            type: "text",
            required: true,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("complement_2"),
            name: "complement_2",
            id: "complement_2",
            type: "text",
            required: false,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("complement_3"),
            name: "complement_3",
            id: "complement_3",
            type: "text",
            required: false,
            validationType: "textWithSymbols",
            maxLength: 255,
            icon: "bi bi-card-text"
        },
        {
            label: t("status"),
            name: "status_id",
            id: "status_id",
            endpoint: "/status/active",
            validationType: "selectRequired",
            type: "hidden",
            customValue: 1,
            required: true
        }
    ]
};

export default Norms554Modals;
