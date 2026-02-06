import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('decrementables', languageId, 'labels');
const t = (key) => labels[key] || key;

const DecrementablesModals = {
  createEndpoint: '/decrementable/create',
  editEndpoint: '/decrementable/update',
  layoutEndpoint: '/decrementable/layout',

  createFormFields: [
    {
      label: t('key'),
      name: 'key',
      id: 'decrementable_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'decrementable_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-dash-circle-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'decrementable_status_id',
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
      id: 'decrementable_id',
      type: 'hidden',
      required: true,
      validationType: 'onlyNumbers',
      primaryKey: true,
      maxLength: 120,
    },
    {
      label: t('key'),
      name: 'key',
      id: 'decrementable_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'decrementable_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-dash-circle-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'decrementable_status_id',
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

export default DecrementablesModals;
