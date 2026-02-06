import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import CustomsAgentsColumns from './CustomsAgentsColumns';
import CustomsAgentsModals from './CustomsAgentsModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('customs_agents', languageId);
const t = (key) => titles[key] || key;

const CustomsAgentsPage = () => {
  const tableEndpoint = '/customs-agents';

  return (
    <Section sectionName="ca_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t('title')}
          endpoint={tableEndpoint}
          columns={CustomsAgentsColumns}
          createFormFields={CustomsAgentsModals.createFormFields}
          createEndpoint={CustomsAgentsModals.createEndpoint}
          editFormFields={CustomsAgentsModals.editFormFields}
          editEndpoint={CustomsAgentsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint+"/layouts",
            jsonExample: Examples
          }}
          modalSize={"modal-xl"}
        />
      )}
    </Section>
  );
};

export default CustomsAgentsPage;
