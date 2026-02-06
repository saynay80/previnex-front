import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import TransportLinesColumns from "./TransportLinesColumns";
import TransportLinesModals from "./TransportLinesModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("transport-lines", languageId);
const t = (key) => titles[key] || key;

const TransportLinesPage = () => {
  const tableEndpoint = "/transport-lines";

  return (
    <Section sectionName="transport_lines_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={TransportLinesColumns}
          createFormFields={TransportLinesModals.createFormFields}
          createEndpoint={TransportLinesModals.createEndpoint}
          editFormFields={TransportLinesModals.editFormFields}
          editEndpoint={TransportLinesModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          modalSize={"modal-xl"}
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint+"/layouts",
            jsonExample: Examples
          }}
        />
      )}
    </Section>
  );
};

export default TransportLinesPage;
