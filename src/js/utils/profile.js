
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";


const STORAGE_URL =
  import.meta.env.VITE_API_URL_STORAGE

  || `${API_URL.replace(/\/api\/?$/, "")}/storage`;


export function buildProfileUrl(profile_picture) {
  if (!profile_picture) return null;

  
  if (profile_picture.startsWith("http")) return profile_picture;

  
  const clean = profile_picture.replace(/^\/?storage\//, "");

  
  return `${STORAGE_URL}/${clean}`;
}
