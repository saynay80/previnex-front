import { buildMaritimeOperationFields } from "../config/MaritimeOperationsFieldsConfig";

export const getMaritimeManifestFormConfig = ({
  operationId,
  initialStatusId = 0,
  t,
  rectified = false,
}) => {
  const baseShow = rectified
    ? `/maritime-operations/show/rectify/${operationId}`
    : `/maritime-operations/show/${operationId}`;

  const baseUpdate = rectified
    ? `/maritime-operations/update_rectify/${operationId}`
    : `/maritime-operations/update/${operationId}`;

  const baseFields = buildMaritimeOperationFields(t, { rectified });

  const fields = baseFields.map((field) =>
    field.name === "operation_status_id"
      ? { ...field, allowedValues: [3] }
      : field
  );


  return {
    titleEdit: t("edit_operation") || "Editar operación marítima",
    fetchEndpoint: baseShow,
    fetchEndpointRectify: `/maritime-operations/show/rectify/${operationId}`,
    saveEndpoint: baseUpdate,
    saveEndpointRectify: `/maritime-operations/update_rectify/${operationId}`,
    sharedSelectEndpoint: "/maritime-operations/selects",
    fields,
  };
};
