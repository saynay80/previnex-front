import { useEffect, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { getExampleFormConfig } from "../config/ExampleFormConfig";

const ExampleCard = ({ onSaved }) => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    (async () => setConfig(await getExampleFormConfig()))();
  }, []);

  if (!config) return null;

  return (
    <DynamicSmartForm
      mode="card"
      formMode="edit"
      title="Editar registro"
      cardTitle="Editar registro"
      cardUseBackground={true}
      fields={config.fields}
      endpointFetch={config.fetchEndpoint}
      endpointSave={config.saveEndpoint}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
      onSubmitSuccess={onSaved}
    />
  );
};

export default ExampleCard;
