import React, { useState, useEffect } from "react";
import Button from "@/components/shared/Button";
import OperationMDetailsModal from "@/modules/operation_m_details/components/OperationMDetailsModal";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

export default function OperationGlobalDetailsButton({
  operationId,
  pedimento,
  reference,
  label,
  className = "",
  icon,
}) {
  const [open, setOpen] = useState(false);
  const [buttonLabel, setButtonLabel] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("operation_m_details", languageId);
      if (!alive) return;
      setButtonLabel(label || json?.buttons?.view_details );
    })();
    return () => {
      alive = false;
    };
  }, [label]);

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        className={className+' btn btn-warning'}
        icon={icon}
        label={buttonLabel}
        disabled={!operationId}
      />

      {open && (
        <OperationMDetailsModal
          operationId={operationId}
          pedimento={pedimento}
          reference={reference}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}