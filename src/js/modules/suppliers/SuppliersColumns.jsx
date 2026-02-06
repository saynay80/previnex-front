import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const headers = await loadModuleJson('suppliers', languageId, 'headers');
const t = (key) => headers[key] || key;

const SuppliersColumns = [
  { Header: t('id'), accessor: 'id' },
  { Header: t('description'), accessor: 'description' },
  { Header: t('address'), accessor: 'address' },
  { Header: t('phone'), accessor: 'phone' },
  { Header: t('tax_id'), accessor: 'tax_id' },
  { Header: t('email'), accessor: 'email' },
  { Header: t('status'), accessor: 'status', actionType: 'statusBadge' },
  {
    Header: t('actions'),
    accessor: 'actions',
    actionType: 'actions',
    actions: ['edit', 'delete'],
  },
];

export default SuppliersColumns;
