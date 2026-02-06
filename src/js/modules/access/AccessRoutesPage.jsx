import React, { useState } from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import AccessRoutesColumnsFactory from "./AccessRoutesColumns.jsx";
import AccessRoutesModal from "./AccessRoutesModal.jsx";
import AccessSectionsManagerModal from "./modals/AccessSectionsManagerModal.jsx";
import AccessRolesEditorModal from "./AccessRolesEditorModal.jsx";
import Section from "@/components/security/Section";
import Button from "@/components/shared/Button";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const texts = await loadModuleJson("accesses", languageId, "routes");
const t = (key) => texts?.[key] || key;

const AccessRoutesPage = () => {
  const tableEndpoint = "/routes";
  const [routeModal, setRouteModal] = useState({ open: false, initial: null });
  const [sectionsModal, setSectionsModal] = useState({ open: false, route: null });
  const [rolesModal, setRolesModal] = useState({ open: false, route: null });
  const [refresh, setRefresh] = useState(false);

  const columns = AccessRoutesColumnsFactory(
    (route) => setSectionsModal({ open: true, route }),
    (route) => setRolesModal({ open: true, route })
  );

  const renderHeaderButtons = () => (
    <div className="d-flex gap-2">
      <Button
        label={t("new_route")}
        className="btn-primary d-flex align-items-center gap-2 br-10"
        icon={<i className="bi bi-plus-lg"></i>}
        onClick={() => setRouteModal({ open: true, initial: null })}
      />
    </div>
  );

  return (
    <Section sectionName="ro_main">
      {({ sectionName, permissions }) => (
        <>
          <DynamicCrudPage
            title={t("title")}
            endpoint={tableEndpoint}
            columns={columns}
            sectionName={sectionName}
            permissions={permissions}
            excelUploadEnabled={false}
            pagination={true}
            refresh={refresh}
            onCreate={() => setRouteModal({ open: true, initial: null })}
            onEdit={(row) => setRouteModal({ open: true, initial: row })}
            customActionButton={renderHeaderButtons}
          />

          {routeModal.open && (
            <AccessRoutesModal
              open={routeModal.open}
              onClose={() => setRouteModal({ open: false, initial: null })}
              initial={routeModal.initial}
              onSaved={() => setRefresh((p) => !p)}
            />
          )}

          {sectionsModal.open && (
            <AccessSectionsManagerModal
              open={sectionsModal.open}
              onClose={() => setSectionsModal({ open: false, route: null })}
              route={sectionsModal.route}
            />
          )}

          {rolesModal.open && (
            <AccessRolesEditorModal
              open={rolesModal.open}
              onClose={() => setRolesModal({ open: false, route: null })}
              route={rolesModal.route}
              onSaved={() => setRefresh((p) => !p)}
            />
          )}
        </>
      )}
    </Section>
  );
};

export default AccessRoutesPage;
