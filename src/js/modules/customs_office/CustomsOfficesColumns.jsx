import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const headers = await loadModuleJson('customs_office', languageId, 'headers');
const t = (key) => headers[key] || key;

const CustomsOfficesColumns = [
    { Header: t('id'), accessor: 'id' },
    { Header: t('name'), accessor: 'name' },
    { Header: t('code'), accessor: 'code' },
    { Header: t('alias'), accessor: 'alias' },
    { Header: t('status'), accessor: 'status', actionType: 'statusBadge' },
    {
        Header: t('actions'),
        accessor: 'actions',
        actionType: 'actions',
        actions: ['edit', 'delete']
    }
];

export default CustomsOfficesColumns;
