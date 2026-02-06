import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

export const getExampleFormConfig = async () => {
  const languageId = await useModuleTranslations();
  const labels = await loadModuleJson("example", languageId, "labels");
  const t = (key) => labels[key] || key;

  return {
    sharedSelectEndpoint: "/example/selects",
    fetchEndpoint: "/example/data/1",
    saveEndpoint: "/example/data/update/1",

    fields: [
      {
        label: t("name"),
        name: "name",
        type: "text",
        colSize: 6,
        required: true,
        validationType: "onlyLetters",
        icon: "bi bi-person"
      },
      {
        label: t("email"),
        name: "email",
        type: "email",
        colSize: 6,
        required: true,
        validationType: "email",
        icon: "bi bi-envelope-at"
      },
      {
        label: t("country"),
        name: "country_id",
        type: "select",
        colSize: 6,
        required: true,
        validationType: "selectRequired",
        sourceKey: "countries",
        icon: "bi bi-geo-alt"
      },
      {
        label: t("organization"),
        name: "organization_id",
        type: "select",
        colSize: 6,
        required: true,
        validationType: "selectRequired",
        sourceKey: "organizations",
        icon: "bi bi-buildings"
      },
      {
        label: t("language"),
        name: "language_id",
        type: "select",
        colSize: 6,
        required: true,
        validationType: "selectRequired",
        sourceKey: "languages",
        icon: "bi bi-translate"
      }
    ]
  };
};
