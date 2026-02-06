import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('incoterm_catalog', languageId, 'labels');
const t = (key) => labels[key] || key;

const IncotermCatalogModals = {
  createEndpoint: '/incoterm-catalog/create',
  editEndpoint: '/incoterm-catalog/update',
  layoutEndpoint: '/incoterm-catalog/layout',

  createFormFields: [
    {
      label: t('key'),
      name: 'key',
      id: 'incoterm_catalog_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'incoterm_catalog_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-card-text',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'incoterm_catalog_status_id',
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
      id: 'incoterm_catalog_id',
      type: 'hidden',
      required: true,
      validationType: 'onlyNumbers',
      primaryKey: true,
      maxLength: 120,
    },
    {
      label: t('key'),
      name: 'key',
      id: 'incoterm_catalog_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('description'),
      name: 'description',
      id: 'incoterm_catalog_description',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-card-text',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'incoterm_catalog_status_id',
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

export default IncotermCatalogModals;
