import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('incrementals', languageId, 'labels');
const t = (key) => labels[key] || key;

const IncrementalsModals = {
  createEndpoint: '/incrementals/create',
  editEndpoint: '/incrementals/update',
  layoutEndpoint: '/incrementals/layout',

  createFormFields: [
    {
      label: t('key'),
      name: 'key',
      id: 'incremental_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'incremental_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-card-text',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'incremental_status_id',
      type: 'hidden',
      endpoint: '/status/active',
      validationType: 'selectRequired',
      customValue: 1,
      required: true,
      colSize: 6,
      maxLength: 120,
    },
  ],

  editFormFields: [
    {
      label: 'ID',
      name: 'id',
      id: 'incremental_id',
      type: 'hidden',
      required: true,
      validationType: 'onlyNumbers',
      primaryKey: true,
      maxLength: 120,
    },
    {
      label: t('key'),
      name: 'key',
      id: 'incremental_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'incremental_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-card-text',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'incremental_status_id',
      type: 'hidden',
      endpoint: '/status/active',
      validationType: 'selectRequired',
      customValue: 1,
      required: true,
      colSize: 6,
      maxLength: 120,
    },
  ],
};

export default IncrementalsModals;
