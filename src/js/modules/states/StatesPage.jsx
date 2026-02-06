import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import StatesColumns from "./StatesColumns";
import StatesModals from "./StatesModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("states", languageId);
const t = (key) => titles[key] || key;

const StatesPage = () => {
  const tableEndpoint = "/states";

  return (
    <Section sectionName="states_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={StatesColumns}
          createFormFields={StatesModals.createFormFields}
          createEndpoint={StatesModals.createEndpoint}
          editFormFields={StatesModals.editFormFields}
          editEndpoint={StatesModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUploadEnabled={true}
          excelUpload={{
            bulkCreateEndpoint: StatesModals.layoutEndpoint,
            jsonExample: Examples
          }}
          modalSize="modal-lg"
        />
      )}
    </Section>
  );
};

export default StatesPage;
