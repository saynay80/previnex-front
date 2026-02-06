import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import Trackings558Columns from './Trackings558Columns';
import Trackings558Modals from './Trackings558Modals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('trackings-558', languageId);
const t = (key) => titles[key] || key;

const Trackings558Page = () => {
  const tableEndpoint = '/trackings-558';

  return (
    <Section sectionName="trackings_558_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={Trackings558Columns}


          // createFormFields={Trackings558Modals.createFormFields}
          // createEndpoint={Trackings558Modals.createEndpoint}

          editFormFields={Trackings558Modals.editFormFields}
          editEndpoint={Trackings558Modals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint + '/layout',
            jsonExample: Examples,
          }}
          modalSize="modal-lg"
        />
      )}
    </Section>
  );
};

export default Trackings558Page;
