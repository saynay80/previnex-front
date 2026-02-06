import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('valuation_methods', languageId, 'labels');
const t = (key) => labels[key] || key;

const ValuationMethodsModals = {
  createEndpoint: '/valuation-method/create',
  editEndpoint: '/valuation-method/update',
  layoutEndpoint: '/valuation-method/layout',

  createFormFields: [
    {
      label: t('key'),
      name: 'key',
      id: 'valuation_method_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('name'),
      name: 'name',
      id: 'valuation_method_name',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-calculator-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'valuation_method_status_id',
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
      id: 'valuation_method_id',
      type: 'hidden',
      required: true,
      validationType: 'onlyNumbers',
      primaryKey: true,
      maxLength: 120,
    },
    {
      label: t('key'),
      name: 'key',
      id: 'valuation_method_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('name'),
      name: 'name',
      id: 'valuation_method_name',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-calculator-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'valuation_method_status_id',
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

export default ValuationMethodsModals;
