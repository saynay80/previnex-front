import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import FigureTypesColumns from './FigureTypesColumns';
import FigureTypesModals from './FigureTypesModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('figure_types', languageId);
const t = (key) => titles[key] || key;

const FigureTypesPage = () => {
  const tableEndpoint = '/figure-types';

  return (
    <Section sectionName="figure_types_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={FigureTypesColumns}
          createFormFields={FigureTypesModals.createFormFields}
          createEndpoint={FigureTypesModals.createEndpoint}
          editFormFields={FigureTypesModals.editFormFields}
          editEndpoint={FigureTypesModals.editEndpoint}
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

export default FigureTypesPage;
