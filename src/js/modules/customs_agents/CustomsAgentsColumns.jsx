import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const headers = await loadModuleJson('customs_agents', languageId, 'headers');
const t = (key) => headers[key] || key;

const CustomsAgentsColumns = [
  { Header: t('id'), accessor: 'id' },
  { Header: t('name'), accessor: 'name' },
  { Header: t('last_name'), accessor: 'last_name' },
  { Header: t('second_last_name'), accessor: 'second_last_name' },
  { Header: t('tax_id'), accessor: 'tax_id' },
  { Header: t('patent'), accessor: 'patent' },
  { Header: t('agency_name'), accessor: 'agency_name' },
  { Header: t('agency_tax_id'), accessor: 'agency_tax_id' },
  { Header: t('status'), accessor: 'status', actionType: 'statusBadge' },
  {
    Header: t('actions'),
    accessor: 'actions',
    actionType: 'actions',
    actions: ['edit', 'delete'],
  },
];

export default CustomsAgentsColumns;
