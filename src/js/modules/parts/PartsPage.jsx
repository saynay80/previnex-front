import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import PartsColumns from "./PartsColumns";
import PartsModals from "./PartsModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("parts", languageId);
const t = (key) => titles[key] || key;

const PartsPage = () => {
  const tableEndpoint = "/parts";

  return (
    <Section sectionName="parts_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={PartsColumns}
          createFormFields={PartsModals.createFormFields}
          createEndpoint={PartsModals.createEndpoint}
          editFormFields={PartsModals.editFormFields}
          editEndpoint={PartsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint+"/layouts",
            jsonExample: Examples
          }}
          modalSize={"modal-lg"}
        />
      )}
    </Section>
  );
};

export default PartsPage;
