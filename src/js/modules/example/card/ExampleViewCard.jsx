import { useEffect, useState } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { getExampleFormConfig } from "../config/ExampleFormConfig";

const ExampleViewCard = () => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    (async () => setConfig(await getExampleFormConfig()))();
  }, []);

  if (!config) return null;

  return (
    <DynamicSmartForm
      mode="card"
      formMode="view"
      title="Ver registro"
      cardTitle="Ver registro"
      cardUseBackground={true}
      fields={config.fields}
      endpointFetch={config.fetchEndpoint}
      sharedSelectEndpoint={config.sharedSelectEndpoint}
    />
  );
};

export default ExampleViewCard;
