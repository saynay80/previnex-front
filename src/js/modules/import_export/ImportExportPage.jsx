import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import ImportExportColumns from "./ImportExportColumns";
import ImportExportModals from "./ImportExportModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("import_export", languageId);
const t = (key) => titles[key] || key;

const ImportExportPage = () => {
  const tableEndpoint = "/import-export";

  return (
      <Section sectionName="import_export_main">
        {({ sectionName, permissions }) => (
            <DynamicCrudPage
                title={t("title")}
                endpoint={tableEndpoint}
                columns={ImportExportColumns}
                createFormFields={ImportExportModals.createFormFields}
                createEndpoint={ImportExportModals.createEndpoint}
                editFormFields={ImportExportModals.editFormFields}
                editEndpoint={ImportExportModals.editEndpoint}
                sectionName={sectionName}
                permissions={permissions}
                excelUpload={{
                  bulkCreateEndpoint: tableEndpoint + "/layouts",
                  jsonExample: Examples
                }}
                modalSize={"modal-lg"}
            />
        )}
      </Section>
  );
};

export default ImportExportPage;
