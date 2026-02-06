import { useEffect, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { getExampleFormConfig } from "../config/ExampleFormConfig";

const ExampleCreateModal = ({ onClose, onSaved }) => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    (async () => {
      const cfg = await getExampleFormConfig();
      setConfig(cfg);
    })();
  }, []);

  if (!config) return null;

  return (
    <DynamicSmartForm
      mode="modal"
      formMode="create"
      title="Crear Ejemplo"
      fields={config.fields}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
      endpointSave={config.saveEndpoint}
      onClose={onClose}
      onSubmitSuccess={onSaved}
    />
  );
};

export default ExampleCreateModal;
