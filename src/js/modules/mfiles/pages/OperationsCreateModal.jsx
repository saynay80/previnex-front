import { useEffect, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import buildOperationCreateFields from "@/modules/inventory/components/config/operationCreateFields";

const OperationsCreateModal = ({
  onClose,
  onSaved,
  sectionName,
  permissions,
}) => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const labels = await loadModuleJson("operations", languageId, "labels");
      const t = (k) => labels?.[k] || k;

      setConfig({
        titleCreate: t("new_operation"),
        saveEndpoint: "/operations/create",
        sharedSelectEndpoint: "/operations/selects",
        fields: buildOperationCreateFields(t),
      });
    })();
  }, []);

  if (!config) return null;

  return (
    <DynamicSmartForm
      mode="modal"
      formMode="create"
      title={config.titleCreate}
      fields={config.fields}
      sectionName={sectionName}
      permissions={permissions}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
      endpointSave={config.saveEndpoint}
      onClose={onClose}
      onSubmitSuccess={onSaved}
      modalSize="modal-lg"
    />
  );
};

export default OperationsCreateModal;
