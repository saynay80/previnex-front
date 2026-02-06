import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const headers = await loadModuleJson('69b', languageId, 'headers');
const t = (key) => headers[key] || key;

const _69bColumns = [
  { Header: t('id'), accessor: 'id' },
  { Header: t('name'), accessor: 'name' },
  { Header: t('tax_id'), accessor: 'tax_id' },
  { Header: t('situation'), accessor: 'taxpayer_69b_status.name' },
  {
    Header: t('sat_global_official_number'),
    accessor: 'sat_global_official_number',
  },
  {
    Header: t('sat_global_official_date'),
    accessor: 'sat_global_official_date',
  },
  {
    Header: t('status'),
    accessor: 'status',
    actionType: 'statusBadge',
  },
  {
    Header: t('actions'),
    accessor: 'actions',
    actionType: 'actions',
    actions: ['edit', 'delete'],
  },
];

export default _69bColumns;
