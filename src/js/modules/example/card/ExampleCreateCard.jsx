import { useEffect, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { getExampleFormConfig } from "../config/ExampleFormConfig";

const ExampleCreateCard = ({ onSaved }) => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    const loadConfig = async () => {
      const cfg = await getExampleFormConfig();
      setConfig(cfg);
    };
    loadConfig();
  }, []);

  if (!config) return null;

  return (
    <DynamicSmartForm
      mode="card"
      formMode="create"
      title="Crear registro"
      cardTitle="Crear registro"
      cardUseBackground={true}
      fields={config.fields}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
      endpointSave={config.saveEndpoint}
      onSubmitSuccess={onSaved}
    />
  );
};

export default ExampleCreateCard;
