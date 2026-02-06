import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import DecrementablesColumns from './DecrementablesColumns';
import DecrementablesModals from './DecrementablesModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('decrementables', languageId);
const t = (key) => titles[key] || key;

const DecrementablesPage = () => {
  const tableEndpoint = '/decrementable';

  return (
    <Section sectionName="decrementables_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={DecrementablesColumns}
          createFormFields={DecrementablesModals.createFormFields}
          createEndpoint={DecrementablesModals.createEndpoint}
          editFormFields={DecrementablesModals.editFormFields}
          editEndpoint={DecrementablesModals.editEndpoint}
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

export default DecrementablesPage;
