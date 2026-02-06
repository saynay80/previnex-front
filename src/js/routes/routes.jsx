import React from "react";



import { useAuth } from "@/contexts/AuthContext";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations(true);
const translations = await loadModuleJson("routes", languageId);
const t = (key) => translations[key] || key;

const modules = import.meta.glob("./**/*Routes.jsx", { eager: true });

const built = Object.values(modules)
  .map((m) => ({
    order: typeof m.order === "number" ? m.order : 999,
    buildRoutes: m.buildRoutes || m.default
  }))
  .filter((x) => typeof x.buildRoutes === "function")
  .sort((a, b) => a.order - b.order)
  .map((x) => x.buildRoutes(t));

const routes = built.flatMap((item) => (Array.isArray(item) ? item : [item]));

export const defaultRedirect = "/panel";
export default routes;
