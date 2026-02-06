import React from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import AddressColumns from "./AddressColumns";
import AddressModals from "./AddressModals";
import Section from "@/components/security/Section";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("address", languageId);
const t = (key) => titles[key] || key;

const AddressPage = () => {
  const tableEndpoint = "/address";

  return (
    <Section sectionName="address_main">
      {({ sectionName, permissions }) => (
        <DynamicCrudPage
          title={t("title")}
          endpoint={tableEndpoint}
          modalSize={'modal-xl'}
          columns={AddressColumns}
          createFormFields={AddressModals.createFormFields}
          createEndpoint={AddressModals.createEndpoint}
          editFormFields={AddressModals.editFormFields}
          editEndpoint={AddressModals.editEndpoint}
          sectionName={sectionName}
          permissions={permissions}
          excelUpload={{
            moduleKey: "address",
            layoutEndpoint: AddressModals.layoutEndpoint
          }}
        />
      )}
    </Section>
  );
};

export default AddressPage;
