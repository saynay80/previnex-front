import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import CountriesColumns from "./CountriesColumns";
import CountriesModals from "./CountriesModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("countries", languageId);
const t = (key) => titles[key] || key;

const CountriesPage = () => {
  const tableEndpoint = "/countries";

  return (
    <Section sectionName="countries_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={CountriesColumns}
          createFormFields={CountriesModals.createFormFields}
          createEndpoint={CountriesModals.createEndpoint}
          editFormFields={CountriesModals.editFormFields}
          editEndpoint={CountriesModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            moduleKey: "countries",
            layoutEndpoint: CountriesModals.layoutEndpoint
          }}
        />
      )}
    </Section>
  );
};

export default CountriesPage;
