import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import IncrementalsColumns from './IncrementalsColumns';
import IncrementalsModals from './IncrementalsModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('incrementals', languageId);
const t = (key) => titles[key] || key;

const IncrementalsPage = () => {
  const tableEndpoint = '/incrementals';

  return (
    <Section sectionName="incrementals_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={IncrementalsColumns}
          createFormFields={IncrementalsModals.createFormFields}
          createEndpoint={IncrementalsModals.createEndpoint}
          editFormFields={IncrementalsModals.editFormFields}
          editEndpoint={IncrementalsModals.editEndpoint}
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

export default IncrementalsPage;
