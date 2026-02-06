import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import CustomsEntryKeyColumns from "./CustomsEntryKeyColumns";
import CustomsEntryKeyModals from "./CustomsEntryKeyModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("customs_entry_key", languageId);
const t = (key) => titles[key] || key;

const CustomsEntryKeyPage = () => {
  const tableEndpoint = "/customs-entry-key";

  return (
    <Section sectionName="customs_entry_key_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={CustomsEntryKeyColumns}
          createFormFields={CustomsEntryKeyModals.createFormFields}
          createEndpoint={CustomsEntryKeyModals.createEndpoint}
          editFormFields={CustomsEntryKeyModals.editFormFields}
          editEndpoint={CustomsEntryKeyModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            moduleKey: "customs_entry_key",
            bulkCreateEndpoint: CustomsEntryKeyModals.layoutEndpoint,
            jsonExample: Examples,
          }}
        />
      )}
    </Section>
  );
};

export default CustomsEntryKeyPage;
