import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('customs_office', languageId, 'labels');
const t = (key) => labels[key] || key;

const baseFields = [
    {
        label: t('name'),
        name: 'name',
        id: 'customs_name',
        type: 'text',
        required: true,
        validationType: 'safeText',
        icon: 'bi bi-building',
        colSize: 12,
        maxLength: 255
    },
    {
        label: t('code'),
        name: 'code',
        id: 'customs_code',
        type: 'text',
        required: true,
        validationType: 'onlyNumbers',
        icon: 'bi bi-upc-scan',
        colSize: 6,
        maxLength: 10
    },
    {
        label: t('alias'),
        name: 'alias',
        id: 'customs_alias',
        type: 'text',
        required: false,
        validationType: 'safeText',
        icon: 'bi bi-tag',
        colSize: 6,
        maxLength: 255
    },
    {
        label: t('status'),
        name: 'status_id',
        id: 'customs_status_id',
        type: 'hidden',
        endpoint: '/status/active',
        validationType: 'selectRequired',
        customValue: 1,
        required: true
    }
];

const CustomsOfficesModals = {
    createEndpoint: '/customs-offices/create',
    editEndpoint: '/customs-offices/update',
    layoutEndpoint: '/customs-offices/layouts',

    createFormFields: [...baseFields],

    editFormFields: [
        {
            label: t('id'),
            name: 'id',
            id: 'customs_id',
            type: 'hidden',
            required: true,
            validationType: 'onlyNumbers',
            primaryKey: true
        },
        ...baseFields
    ]
};

export default CustomsOfficesModals;
