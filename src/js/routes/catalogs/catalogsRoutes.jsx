import { buildGeoOriginCatalogRoutes } from "./catalogs/geoOriginCatalogRoutes";
import { buildOrganizationStructureCatalogRoutes } from "./catalogs/organizationStructureCatalogRoutes";
import { buildParcelAndPartnersCatalogRoutes } from "./catalogs/parcelAndPartnersCatalogRoutes";
import { buildCustomsTradeCatalogRoutes } from "./catalogs/customsTradeCatalogRoutes";
import { buildFinanceCatalogRoutes } from "./catalogs/financeCatalogRoutes";
import { buildComplianceCatalogRoutes } from "./catalogs/complianceCatalogRoutes";

export const order = 20;

export const buildRoutes = (t) => ({
  menuName: t("catalogs"),
  menuIcon: "bi bi-menu-down",
  subMenu: [
    buildOrganizationStructureCatalogRoutes(t),
    buildGeoOriginCatalogRoutes(t),
    buildParcelAndPartnersCatalogRoutes(t),
    buildCustomsTradeCatalogRoutes(t),
    buildFinanceCatalogRoutes(t),
    buildComplianceCatalogRoutes(t)
  ]
});

export default buildRoutes;
