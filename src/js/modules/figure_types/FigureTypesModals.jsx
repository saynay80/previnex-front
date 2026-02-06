import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('figure_types', languageId, 'labels');
const t = (key) => labels[key] || key;

const FigureTypesModals = {
  createEndpoint: '/figure-types/create',
  editEndpoint: '/figure-types/update',
  layoutEndpoint: '/figure-types/layout',

  createFormFields: [
    {
      label: t('key'),
      name: 'key',
      id: 'figure_type_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'figure_type_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-person-badge-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'figure_type_status_id',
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
      id: 'figure_type_id',
      type: 'hidden',
      required: true,
      validationType: 'onlyNumbers',
      primaryKey: true,
      maxLength: 120,
    },
    {
      label: t('key'),
      name: 'key',
      id: 'figure_type_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'figure_type_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-person-badge-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'figure_type_status_id',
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

export default FigureTypesModals;
