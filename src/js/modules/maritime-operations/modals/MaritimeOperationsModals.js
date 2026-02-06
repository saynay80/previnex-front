import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { buildMaritimeOperationFields } from "../config/MaritimeOperationsFieldsConfig";

export const getMaritimeOperationsFormConfig = async () => {
  const languageId = await useModuleTranslations();
  const labels = await loadModuleJson(
    "maritime_operations",
    languageId,
    "labels"
  );
  const t = (key) => labels[key] || key;

  const baseFields = buildMaritimeOperationFields(t, { rectified: false });

  const fields = baseFields.map((field) =>
    field.name === "operation_status_id"
      ? { ...field, allowedValues: [2] }
      : field
  );

  return {
    titleCreate: t("new_maritime_operation"),
    saveEndpoint: "/maritime-operations/create",
    saveRectifiedEndpoint: "/maritime-operations/create_rectify",
    sharedSelectEndpoint: "/maritime-operations/selects",
    fields,
  };
};
