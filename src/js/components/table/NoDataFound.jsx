import React, { useEffect, useState } from "react";
import "../../../assets/css/components/not_found_table.css";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const NoDataFound = () => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const tableText = await loadModuleJson("table", languageId);
      setMessage(tableText.table.noData);
    })();
  }, []);

  if (!message) return null;

  return (
    <div className="no-data-found-table d-flex flex-column align-items-center justify-content-center text-center">
      <div className="no-data-icon-wrapper">
        <div className="no-data-core">
          <i className="bi bi-search no-data-icon" />
        </div>
      </div>

      <h5 className="no-data-title mt-5">{message}</h5>
    </div>
  );
};

export default NoDataFound;
