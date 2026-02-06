import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const labels = await loadModuleJson('folders', languageId, 'labels');
const t = (key) => labels[key] || key;

const FoldersModals = {
  createEndpoint: '/folders/create',
  editEndpoint: '/folders/update',
  layoutEndpoint: '/folders/layout',

  createFormFields: [
    {
      label: t('name'),
      name: 'name',
      id: 'folder_name',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-folder-fill',
    },
    {
      label: t('audit_type'),
      name: 'audit_type_id',
      id: 'folder_audit_type_id',
      type: 'select',
      endpoint: '/audit-types/active',
      validationType: 'select',
      required: false,
      colSize: 6,
      icon: 'bi bi-clipboard-check',
      placeholder: t('select_audit_type'),
      allowClear: true, // Para permitir seleccionar "ninguno"
      fieldLabel: 'name',
      fieldValue: 'id',
      nullable: true // Importante para permitir null
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'folder_status_id',
      type: 'hidden',
      endpoint: '/status/active',
      validationType: 'selectRequired',
      customValue: 1,
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-check-circle-fill',
    },
  ],

  editFormFields: [
    {
      label: 'ID',
      name: 'id',
      id: 'folder_id',
      type: 'hidden',
      required: true,
      validationType: 'onlyNumbers',
      primaryKey: true,
      maxLength: 120,
    },
    {
      label: t('name'),
      name: 'name',
      id: 'folder_name',
      type: 'text',
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-folder-fill',
    },
    {
      label: t('audit_type'),
      name: 'audit_type_id',
      id: 'folder_audit_type_id',
      type: 'select',
      endpoint: '/audit-types/active',
      validationType: 'select',
      required: false,
      colSize: 6,
      icon: 'bi bi-clipboard-check',
      placeholder: t('select_audit_type'),
      allowClear: true,
      fieldLabel: 'name',
      fieldValue: 'id',
      nullable: true
    },
    {
      label: t('status'),
      name: 'status_id',
      id: 'folder_status_id',
      type: 'hidden',
      endpoint: '/status/active',
      validationType: 'selectRequired',
      customValue: 1,
      required: true,
      colSize: 6,
      maxLength: 120,
      icon: 'bi bi-check-circle-fill',
    },
  ],
};

export default FoldersModals;