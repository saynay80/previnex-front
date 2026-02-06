import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('customers', languageId, 'labels');
const t = (key) => labels[key] || key;

const CustomersModals = {
    createEndpoint: '/customers/create',
    editEndpoint: '/customers/update',
    layoutEndpoint: '/customers/layout',

    createFormFields: [
        { 
            label: t('name'),
            name: 'name',
            id: 'customers_name',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'textWithSymbols',
            maxLength: 255,
            icon: "bi bi-person"
        },
        { 
            label: t('rfc'),
            name: 'rfc',
            id: 'customers_rfc',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'onlyLettersAndNumbers',
            maxLength: 13,
            icon: "bi bi-card-heading"
        },
        { 
            label: t('phone'),
            name: 'phone',
            id: 'customers_phone',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'onlyNumbers',
            maxLength: 15,
            icon: "bi bi-telephone"
        },
        { 
            label: t('email'),
            name: 'email',
            id: 'customers_email',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'email',
            maxLength: 150,
            icon: "bi bi-envelope"
        },
        { 
            label: t('tax_address'),
            name: 'tax_address',
            id: 'customers_tax_address',
            type: 'text',
            required: true,
            colSize: 12,
            validationType: 'textWithSymbols',
            maxLength: 500,
            icon: "bi bi-geo-alt"
        },
        {
            label: t('type_of_person'),
            name: 'type_of_persones_id',
            id: 'customers_type_of_persones_id',
            type: "select",
            endpoint: '/type_of_person/active',
            validationType: 'selectRequired',
            customValue: 1,
            required: true,
            icon: "bi bi-people"
        },
        {
            label: t('status'),
            name: 'status_id',
            id: 'customers_status_id',
            type: "hidden",
            endpoint: '/status/active',
            validationType: 'selectRequired',
            customValue: 1,
            required: true,
        },
    ],

    editFormFields: [
        {
            label: t('id'),
            name: 'id',
            id: 'customers_id',
            type: 'hidden',
            required: true,
            validationType: 'onlyNumbers',
            primaryKey: true,
        },
        { 
            label: t('name'),
            name: 'name',
            id: 'customers_name',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'onlyLetters',
            maxLength: 255,
            icon: "bi bi-person"
        },
        { 
            label: t('rfc'),
            name: 'rfc',
            id: 'customers_rfc',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'onlyLettersAndNumbers',
            maxLength: 13,
            icon: "bi bi-card-heading"
        },
        { 
            label: t('phone'),
            name: 'phone',
            id: 'customers_phone',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'onlyNumbers',
            maxLength: 15,
            icon: "bi bi-telephone"
        },
        { 
            label: t('email'),
            name: 'email',
            id: 'customers_email',
            type: 'text',
            required: true,
            colSize: 6,
            validationType: 'email',
            maxLength: 150,
            icon: "bi bi-envelope"
        },
        { 
            label: t('tax_address'),
            name: 'tax_address',
            id: 'customers_tax_address',
            type: 'text',
            required: true,
            colSize: 12,
            validationType: 'textWithSymbols',
            maxLength: 500,
            icon: "bi bi-geo-alt"
        },
        {
            label: t('type_of_person'),
            name: 'type_of_persones_id',
            id: 'customers_type_of_persones_id',
            type: "select",
            endpoint: '/type_of_person/active',
            validationType: 'selectRequired',
            customValue: 1,
            required: true,
            icon: "bi bi-people"
        },
        {
            label: t('status'),
            name: 'status_id',
            id: 'customers_status_id',
            type: "select",
            endpoint: '/status/active',
            validationType: 'selectRequired',
            customValue: 1,
            required: true,
            colSize: 6,
            icon: "bi bi-toggle-on"
        },
    ],
};

export default CustomersModals;
