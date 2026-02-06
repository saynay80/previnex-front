import apiService from "@/services/apiService";
const LANGUAGE_KEY = "user_language_id";

export const fetchUser = async () => {
  const response = await apiService.get("/users/me");
  if (response.status) {
    window.globalUser = response.data;
    localStorage.setItem(LANGUAGE_KEY, response.data.language_id);
    return response.data;
  }
  return null;
};
