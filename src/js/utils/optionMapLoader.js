import { OptionsRepo } from "@/utils/optionsRepo";

export const loadPetitionMap = async (moduleKey, petitionFile) => {
  const json = await OptionsRepo.readJson(`data/${moduleKey}`, petitionFile);
  return json || { textToId: {}, idToText: {} };
};
