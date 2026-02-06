import { getLanguageInfo } from "./config";

export const loadModuleJson = async (moduleName, languageId, subModule = null) => {
  const { code } = getLanguageInfo(languageId);

  try {
    const json = await import(`./modules/${moduleName}.json`);
    const full = json.default?.[code] || {};

    if (subModule) {
      return full?.[subModule] || {};
    }

    return full;
  } catch (error) {
    console.error(
      `Error loading module: ${moduleName}, lang: ${code}, sub: ${subModule}`,
      error
    );
    return {};
  }
};
