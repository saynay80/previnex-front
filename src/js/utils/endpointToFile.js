export const endpointToFile = (endpoint) => {
  const clean = (endpoint || "").replace(/^\/+/, "").replace(/\/+/g, "_");
  return `${clean}.json`;
};
