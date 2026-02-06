import { useEffect, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { getExampleFormConfig } from "../config/ExampleFormConfig";

const ExampleViewModal = ({ onClose }) => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    (async () => setConfig(await getExampleFormConfig()))();
  }, []);

  if (!config) return null;

  return (
    <DynamicSmartForm
      mode="modal"
      title="Ver Información"
      formMode="view"
      fields={config.fields}
      endpointFetch={config.fetchEndpoint}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
      onClose={onClose}
    />
  );
};

export default ExampleViewModal;
