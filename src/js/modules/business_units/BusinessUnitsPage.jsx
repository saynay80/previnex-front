import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import BusinessUnitsColumns from "./BusinessUnitsColumns";
import BusinessUnitsModals from "./BusinessUnitsModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("business_units", languageId);
const t = (key) => titles[key] || key;

const BusinessUnitsPage = () => {
  const tableEndpoint = "/business-units";

  return (
    <Section sectionName="business_unit_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={BusinessUnitsColumns}
          createFormFields={BusinessUnitsModals.createFormFields}
          createEndpoint={BusinessUnitsModals.createEndpoint}
          editFormFields={BusinessUnitsModals.editFormFields}
          editEndpoint={BusinessUnitsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            bulkCreateEndpoint: tableEndpoint + "/layouts",
            jsonExample: Examples,
          }}
          modalSize={"modal-xl"}
        />
      )}
    </Section>
  );
};

export default BusinessUnitsPage;
