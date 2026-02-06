import { useEffect, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { getExampleFormConfig } from "../config/ExampleFormConfig";

const ExampleModal = ({ onClose, onSaved }) => {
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
      formMode="edit"
      title="Editar Ejemplo"
      fields={config.fields}
      endpointFetch={config.fetchEndpoint}
      endpointSave={config.saveEndpoint}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
      onClose={onClose}
      onSubmitSuccess={onSaved}
    />
  );
};

export default ExampleModal;
