import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import ValuationMethodsColumns from './ValuationMethodsColumns';
import ValuationMethodsModals from './ValuationMethodsModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('valuation_methods', languageId);
const t = (key) => titles[key] || key;

const ValuationMethodsPage = () => {
  const tableEndpoint = '/valuation-method';

  return (
    <Section sectionName="valuation_methods_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={ValuationMethodsColumns}
          createFormFields={ValuationMethodsModals.createFormFields}
          createEndpoint={ValuationMethodsModals.createEndpoint}
          editFormFields={ValuationMethodsModals.editFormFields}
          editEndpoint={ValuationMethodsModals.editEndpoint}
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

export default ValuationMethodsPage;
