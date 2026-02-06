import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const headers = await loadModuleJson('folders', languageId, 'headers');
const t = (key) => headers[key] || key;

const FoldersColumns = [
  { Header: t('id'), accessor: 'id' },
  { Header: t('name'), accessor: 'name' },
  { 
    Header: t('audit_type'), 
    accessor: 'audit_type', 
    Cell: ({ value }) => {
      if (!value) return '-';
      return value.name || '-';
    }
  },
  { Header: t('status'), accessor: 'status', actionType: 'statusBadge' },
  {
    Header: t('actions'),
    accessor: 'actions',
    actionType: 'actions',
    actions: ['edit', 'delete'],
  },
];

export default FoldersColumns;