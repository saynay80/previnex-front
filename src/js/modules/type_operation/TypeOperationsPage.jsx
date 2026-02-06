import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import OperationsColumns from "./TypeOperationsColumns";
import OperationsModals from "./TypeOperationsModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("type-operations", languageId);
const t = (key) => titles[key] || key;

const OperationsPage = () => {
  const tableEndpoint = "/type-operations";

  return (
    <Section sectionName="type_operations_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={OperationsColumns}
          createFormFields={OperationsModals.createFormFields}
          createEndpoint={OperationsModals.createEndpoint}
          editFormFields={OperationsModals.editFormFields}
          editEndpoint={OperationsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint + "/layouts",
            jsonExample: Examples
          }}
          modalSize="modal-lg"
        />
      )}
    </Section>
  );
};

export default OperationsPage;
