import React, { useEffect, useState } from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import SectionsPermissionsColumns from "./SectionsPermissionsColumns.jsx";
import SectionsPermissionsModals from "./SectionsPermissionsModals.jsx";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { loadModuleJson } from "@/../i18n/loader";

const SectionsPermissionsPage = () => {
    const tableEndpoint = "section-permissions";
    const [title, setTitle] = useState("Sections and Permissions");

    useEffect(() => {
        (async () => {
            const lang = await useModuleTranslations();
            const labels = await loadModuleJson("accesos", lang, "sections_permissions");
            setTitle(labels?.title || title);
        })();
    }, []);

    return (
        <DynamicCrudPage
            title={title}
            endpoint={tableEndpoint}
            columns={SectionsPermissionsColumns}
            createFormFields={SectionsPermissionsModals.createFormFields}
            createEndpoint={SectionsPermissionsModals.createEndpoint}
            editFormFields={SectionsPermissionsModals.editFormFields}
            editEndpoint={SectionsPermissionsModals.editEndpoint}
        />
    );
};

export default SectionsPermissionsPage;
