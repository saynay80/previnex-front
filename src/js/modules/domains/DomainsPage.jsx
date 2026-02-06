import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import DomainsColumns from "./DomainsColumns";
import DomainsModals from "./DomainsModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("domains", languageId);
const t = (key) => titles[key] || key;

const DomainsPage = () => {
  const tableEndpoint = "/domains";

  return (
    <Section sectionName="domains_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={DomainsColumns}
          createFormFields={DomainsModals.createFormFields}
          createEndpoint={DomainsModals.createEndpoint}
          editFormFields={DomainsModals.editFormFields}
          editEndpoint={DomainsModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            moduleKey: "domains",
            layoutEndpoint: DomainsModals.layoutEndpoint
          }}
        />
      )}
    </Section>
  );
};

export default DomainsPage;