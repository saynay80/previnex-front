import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('payment_methods', languageId, 'labels');
const t = (key) => labels[key] || key;

const PaymentMethodsModals = {
  createEndpoint: '/payment-method/create',
  editEndpoint: '/payment-method/update',
  layoutEndpoint: '/payment-method/layout',

  createFormFields: [
    {
      label: t('key'),
      name: 'key',
      id: 'payment_method_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('name'),
      name: 'name',
      id: 'payment_method_name',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-credit-card-2-front-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'payment_method_status_id',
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
      id: 'payment_method_id',
      type: 'hidden',
      required: true,
      validationType: 'onlyNumbers',
      primaryKey: true,
      maxLength: 120,
    },
    {
      label: t('key'),
      name: 'key',
      id: 'payment_method_key',
      type: 'text',
      required: false,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-key-fill',
    },
    {
      label: t('name'),
      name: 'name',
      id: 'payment_method_name',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-credit-card-2-front-fill',
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'payment_method_status_id',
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

export default PaymentMethodsModals;
