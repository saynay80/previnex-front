export const buildMaps = (options, labelKey, valueKey) => {
  const textToId = {};
  const idToText = {};
  (options || []).forEach(o => {
    const id = String(o[valueKey]);
    const text = String(o[labelKey]);
    if (text) textToId[text] = id;
    if (id) idToText[id] = text;
  });
  return { textToId, idToText };
};

export const isDifferent = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
