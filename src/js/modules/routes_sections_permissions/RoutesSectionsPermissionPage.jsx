import React, { useState, useEffect } from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import RoutesColumns from "@/modules/routes/RoutesColumns";
import RoutesModals from "@/modules/routes/RoutesModals";
import RolesColumns from "@/modules/roles/RolesColumns";
import RolesModals from "@/modules/roles/RolesModals";
import SectionsColumns from "@/modules/sections/SectionsColumns";
import SectionsModals from "@/modules/sections/SectionsModals";
import RoutesPermissionColumns from "@/modules/routes_permission/RoutesPermissionColumns";
import RoutesPermissionModals from "@/modules/routes_permission/RoutesPermissionModals";
import SectionsPermissionsColumns from "@/modules/sections_permissions/SectionsPermissionsColumns";
import SectionsPermissionsModals from "@/modules/sections_permissions/SectionsPermissionsModals";
import Section from "@/components/security/Section";
import { Tabs, Tab } from "react-bootstrap";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const RoutesSectionsPermissionPage = () => {
  const [activeTab, setActiveTab] = useState("roles");
  const [t, setT] = useState(() => (key) => key);

  useEffect(() => {
    const loadTranslations = async () => {
      const languageId = await useModuleTranslations();
      const json = await loadModuleJson("accesos", languageId, "routes_permissions");
      setT(() => (key) => json?.tabs?.[key] || key);
    };
    loadTranslations();
  }, []);

  return (
    <div className="container-fluid px-3">
      <div className="card-scroll-wrapper mt-3">
        <Tabs
          activeKey={activeTab}
          onSelect={(key) => setActiveTab(key)}
          id="routes-sections-tabs"
          className="m-3 border rounded p-2 bg-w shadow-sm"
        >
          <Tab eventKey="roles" title={<span className="fw-bold text-primary"><i className="bi bi-person-badge me-1" />{t("roles")}</span>}>
            <Section sectionName="rol_main">
              {({ sectionName, permissions }) => (
                <DynamicCrudPage
                  title={t("roles")}
                  endpoint="/roles"
                  columns={RolesColumns}
                  createFormFields={RolesModals.createFormFields}
                  createEndpoint={RolesModals.createEndpoint}
                  editFormFields={RolesModals.editFormFields}
                  editEndpoint={RolesModals.editEndpoint}
                  sectionName={sectionName}
                  permissions={permissions}
                  cardMarginTop="mt-2"
                />
              )}
            </Section>
          </Tab>

          <Tab eventKey="routes" title={<span className="fw-bold text-primary"><i className="bi bi-signpost me-1" />{t("routes")}</span>}>
            <Section sectionName="ro_main">
              {({ sectionName, permissions }) => (
                <DynamicCrudPage
                  title={t("routes")}
                  endpoint="/routes"
                  columns={RoutesColumns}
                  createFormFields={RoutesModals.createFormFields}
                  createEndpoint={RoutesModals.createEndpoint}
                  editFormFields={RoutesModals.editFormFields}
                  editEndpoint={RoutesModals.editEndpoint}
                  sectionName={sectionName}
                  permissions={permissions}
                  cardMarginTop="mt-2"
                />
              )}
            </Section>
          </Tab>

          <Tab eventKey="routes-permissions" title={<span className="fw-bold text-primary"><i className="bi bi-git me-1" />{t("routes_permissions")}</span>}>
            <Section sectionName="rop_main">
              {({ sectionName, permissions }) => (
                <DynamicCrudPage
                  title={t("routes_permissions")}
                  endpoint="/routes-permissions"
                  columns={RoutesPermissionColumns}
                  createFormFields={RoutesPermissionModals.createFormFields}
                  createEndpoint={RoutesPermissionModals.createEndpoint}
                  editFormFields={RoutesPermissionModals.editFormFields}
                  editEndpoint={RoutesPermissionModals.editEndpoint}
                  sectionName={sectionName}
                  permissions={permissions}
                  cardMarginTop="mt-2"
                />
              )}
            </Section>
          </Tab>

          <Tab eventKey="sections" title={<span className="fw-bold text-primary"><i className="bi bi-layout-three-columns me-1" />{t("sections")}</span>}>
            <Section sectionName="se_main">
              {({ sectionName, permissions }) => (
                <DynamicCrudPage
                  title={t("sections")}
                  endpoint="/sections"
                  columns={SectionsColumns}
                  createFormFields={SectionsModals.createFormFields}
                  createEndpoint={SectionsModals.createEndpoint}
                  editFormFields={SectionsModals.editFormFields}
                  editEndpoint={SectionsModals.editEndpoint}
                  sectionName={sectionName}
                  permissions={permissions}
                  cardMarginTop="mt-2"
                />
              )}
            </Section>
          </Tab>

          <Tab eventKey="sections-permissions" title={<span className="fw-bold text-primary"><i className="bi bi-shield-lock me-1" />{t("sections_permissions")}</span>}>
            <Section sectionName="sepe_main">
              {({ sectionName, permissions }) => (
                <DynamicCrudPage
                  title={t("sections_permissions")}
                  endpoint="/section-permissions"
                  columns={SectionsPermissionsColumns}
                  createFormFields={SectionsPermissionsModals.createFormFields}
                  createEndpoint={SectionsPermissionsModals.createEndpoint}
                  editFormFields={SectionsPermissionsModals.editFormFields}
                  editEndpoint={SectionsPermissionsModals.editEndpoint}
                  sectionName={sectionName}
                  permissions={permissions}
                  cardMarginTop="mt-2"
                />
              )}
            </Section>
          </Tab>
        </Tabs>
      </div>
    </div>
  );
};

export default RoutesSectionsPermissionPage;
