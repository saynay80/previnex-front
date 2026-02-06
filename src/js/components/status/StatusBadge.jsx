import React, { useEffect, useState } from "react";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { loadModuleJson } from "@/../i18n/loader";

const StatusBadge = ({ status }) => {
  const statusId = status?.id ? parseInt(status.id, 10) : 0;
  const [labels, setLabels] = useState(null);

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("status", languageId);
      setLabels(json.status.badges);
    })();
  }, []);

  if (!labels) return null;

  const statusDetails = {
    1: ["btn-success", "bi-patch-check-fill", labels.active],
    2: ["btn-danger", "bi-patch-minus-fill", labels.inactive],
    default: ["btn-secondary", "bi-question-circle-fill", labels.unknown]
  };

  const [badgeClass, iconClass, displayText] = statusDetails[statusId] || statusDetails.default;

  return (
    <span className={`badge p-2 br-10 ${badgeClass} upper`}>
      <i className={`bi ${iconClass} me-1`}></i> {displayText}
    </span>
  );
};

export default StatusBadge;
