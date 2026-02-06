import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import PaymentMethodsColumns from './PaymentMethodsColumns';
import PaymentMethodsModals from './PaymentMethodsModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('payment_methods', languageId);
const t = (key) => titles[key] || key;

const PaymentMethodsPage = () => {
  const tableEndpoint = '/payment-method';

  return (
    <Section sectionName="payment_methods_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={PaymentMethodsColumns}
          createFormFields={PaymentMethodsModals.createFormFields}
          createEndpoint={PaymentMethodsModals.createEndpoint}
          editFormFields={PaymentMethodsModals.editFormFields}
          editEndpoint={PaymentMethodsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          modalSize="modal-lg"
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint + '/layout',
            jsonExample: Examples,
          }}
        />
      )}
    </Section>
  );
};

export default PaymentMethodsPage;
