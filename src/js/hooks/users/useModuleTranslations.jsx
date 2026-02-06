const LANGUAGE_KEY = "user_language_id";

export const useModuleTranslations = () => {
  const localLanguage = localStorage.getItem(LANGUAGE_KEY);
  if (localLanguage) {
    return parseInt(localLanguage, 10);
  }

  const globalUser = window.globalUser || {};
  return globalUser.language_id || 1;
};
