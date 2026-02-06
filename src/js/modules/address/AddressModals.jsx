import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("address", languageId, "labels");
const t = (key) => labels[key] || key;

const AddressModals = {
    size: "modal-xl",
    createEndpoint: "/address/create",
    editEndpoint: "/address/update",
    layoutEndpoint: "/address/layouts",

    createFormFields: [
        {
            label: t("address_line"),
            name: "address_line",
            id: "address_line",
            type: "text",
            required: true,
            validationType: "textWithSymbols",
            maxLength: 60,
            colSize: 12,
            icon: "bi bi-upc-scan"
        },
        {
            label: t("city"),
            name: "city",
            id: "city",
            type: "text",
            required: true,
            validationType: "onlyLetters",
            maxLength: 60,
            icon: "bi bi-geo-alt",
            colSize: 6,
        },
        {
            label: t("state"),
            name: "state",
            id: "state",
            type: "text",
            required: true,
            validationType: "onlyLetters",
            maxLength: 60,
            icon: "bi bi-map",
            colSize: 6,
        },
        {
            label: t("zip_code"),
            name: "zip_code",
            id: "zip_code",
            type: "text",
            required: true,
            validationType: "onlyNumbers",
            maxLength: 10,
            colSize: 6,
            icon: "bi bi-mailbox"
        },
        {
            label: t("country_id"),
            name: "country_id",
            id: "country_id",
            type: "select",
            endpoint: "/countries/active",
            validationType: "selectRequired",
            required: true,
            icon: "bi bi-globe",
            colSize: 6,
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
            label: t("address_line"),
            name: "address_line",
            id: "address_line",
            type: "text",
            required: false,
            validationType: "textWithSymbols",
            maxLength: 60,
            colSize: 12,
            icon: "bi bi-upc-scan"
        },
        {
            label: t("city"),
            name: "city",
            id: "city",
            type: "text",
            required: true,
            colSize: 6,
            validationType: "onlyLetters",
            maxLength: 60,
            icon: "bi bi-geo-alt"
        },
        {
            label: t("state"),
            name: "state",
            id: "state",
            type: "text",
            required: true,
            colSize: 6,
            validationType: "onlyLetters",
            maxLength: 60,
            icon: "bi bi-map"
        },
        {
            label: t("zip_code"),
            name: "zip_code",
            id: "zip_code",
            type: "text",
            required: true,
            colSize: 6,
            validationType: "onlyNumbers",
            maxLength: 10,
            icon: "bi bi-mailbox"
        },
        {
            label: t("country_id"),
            name: "country_id",
            id: "country_id",
            type: "select",
            endpoint: "/countries/active",
            validationType: "selectRequired",
            required: true,
            colSize: 6,
            icon: "bi bi-globe"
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

export default AddressModals;
