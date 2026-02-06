import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import CurrencyColumns from "./CurrencyColumns";
import CurrencyModals from "./CurrencyModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("currency", languageId);
const t = (key) => titles[key] || key;

const CurrencyPage = () => {
  const tableEndpoint = "/currencies";

  return (
    <Section sectionName="currency_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={CurrencyColumns}
          createFormFields={CurrencyModals.createFormFields}
          createEndpoint={CurrencyModals.createEndpoint}
          editFormFields={CurrencyModals.editFormFields}
          editEndpoint={CurrencyModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            moduleKey: "currency",
            layoutEndpoint: CurrencyModals.layoutEndpoint
          }}
        />
      )}
    </Section>
  );
};

export default CurrencyPage;
