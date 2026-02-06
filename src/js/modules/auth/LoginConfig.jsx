import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

export const useLoginConfig = async () => {
  const languageId = await useModuleTranslations();
  const authData = await loadModuleJson("auth", languageId);
  const authText = authData?.login || {};

  const tLabel = (key) => authText?.labels?.[key] || key;
  const tPlaceholder = (key) => authText?.placeholders?.[key] || "";
  const tButton = (key) => authText?.buttons?.[key] || key;

  const loginFields = [
    {
      name: "username",
      label: tLabel("username"),
      type: "text",
      validationType: "textWithSymbols",
      required: true,
      icon: "bi bi-person",
      placeholder: tPlaceholder("username"),
    },
    {
      name: "password",
      label: tLabel("password"),
      type: "password",
      validationType: "textWithSymbols",
      required: true,
      icon: "bi bi-eye-slash",
      placeholder: tPlaceholder("password"),
    },
  ];

  const loginButtons = [
    {
      label: tButton("login"),
      width: "w-100",
      action: "submit",
    },
  ];

  return { authText, loginFields, loginButtons };
};
