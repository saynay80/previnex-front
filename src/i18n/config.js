export const getLanguageInfo = (languageId) => {
  const map = {
    1: { id: 1, code: "spa", name: "Español" },
    2: { id: 2, code: "eng", name: "English" },
    3: { id: 3, code: "zho", name: "中文" },
  };
  return map[languageId] || map[1];
};
