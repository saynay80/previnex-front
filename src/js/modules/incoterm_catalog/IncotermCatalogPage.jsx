import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import IncotermCatalogColumns from './IncotermCatalogColumns';
import IncotermCatalogModals from './IncotermCatalogModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('incoterm_catalog', languageId);
const t = (key) => titles[key] || key;

const IncotermCatalogPage = () => {
  const tableEndpoint = '/incoterm-catalog';

  return (
    <Section sectionName="incoterm_catalog_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={IncotermCatalogColumns}
          createFormFields={IncotermCatalogModals.createFormFields}
          createEndpoint={IncotermCatalogModals.createEndpoint}
          editFormFields={IncotermCatalogModals.editFormFields}
          editEndpoint={IncotermCatalogModals.editEndpoint}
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

export default IncotermCatalogPage;
