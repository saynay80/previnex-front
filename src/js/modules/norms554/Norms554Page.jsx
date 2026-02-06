import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import Norms554Columns from "./Norms554Columns";
import Norms554Modals from "./Norms554Modals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("norms554", languageId);
const t = (key) => titles[key] || key;

const Norms554Page = () => {
  const tableEndpoint = "/norms554";

  return (
    <Section sectionName="norms_554_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          columns={Norms554Columns}
          createFormFields={Norms554Modals.createFormFields}
          createEndpoint={Norms554Modals.createEndpoint}
          editFormFields={Norms554Modals.editFormFields}
          editEndpoint={Norms554Modals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            moduleKey: "norms_554",
            layoutEndpoint: Norms554Modals.layoutEndpoint
          }}
        />
      )}
    </Section>
  );
};

export default Norms554Page;
