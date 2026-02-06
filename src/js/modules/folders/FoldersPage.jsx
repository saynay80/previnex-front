import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import FoldersColumns from './FoldersColumns';
import FoldersModals from './FoldersModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('folders', languageId);
const t = (key) => titles[key] || key;

const FoldersPage = () => {
  const tableEndpoint = '/folders';

  return (
    <Section sectionName="folders_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={FoldersColumns}
          createFormFields={FoldersModals.createFormFields}
          createEndpoint={FoldersModals.createEndpoint}
          editFormFields={FoldersModals.editFormFields}
          editEndpoint={FoldersModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          modalSize="modal-lg"
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint + '/layout',
            jsonExample: Examples,
          }}
          formatter={(data) => {
            return data;
          }}
        />
      )}
    </Section>
  );
};

export default FoldersPage;