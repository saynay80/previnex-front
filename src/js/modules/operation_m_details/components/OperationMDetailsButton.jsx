import React, { useState, useEffect } from "react";
import Button from "@/components/shared/Button";
import OperationDetailsModal from "./OperationMDetailsModal";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const OperationDetailsButton = ({ operationId, pedimento, reference, className = "", icon }) => {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("operation_m_details", languageId);
      if (!alive) return;
      setLabel(json?.buttons?.view_details);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className={className}
        icon={icon}
        label={label}
        disabled={!operationId}
      />

      {open && (
        <OperationDetailsModal
          operationId={operationId}
          pedimento={pedimento}
          reference={reference}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
};

export default OperationDetailsButton;