import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const headers = await loadModuleJson('incoterm_catalog', languageId, 'headers');
const t = (key) => headers[key] || key;

const IncotermCatalogColumns = [
  { Header: t('id'), accessor: 'id' },
  { Header: t('key'), accessor: 'key' },
  { Header: t('description'), accessor: 'description' },
  { Header: t('status'), accessor: 'status', actionType: 'statusBadge' },
  {
    Header: t('actions'),
    accessor: 'actions',
    actionType: 'actions',
    actions: ['edit', 'delete'],
  },
];

export default IncotermCatalogColumns;
