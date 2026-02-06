import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import apiService from "@/services/apiService";
import routes, { defaultRedirect } from "@/routes/Routes";
import {
  getEncryptedUser,
  setEncryptedUser,
  clearEncryptedAuthUser,
} from "@/utils/secureStorage";

const AuthContext = createContext();

const findCurrentRoute = (pathname) => {
  const searchRoute = (routesArray) => {
    for (const route of routesArray) {
      if (route.path === pathname) return route;
      if (route.subMenu) {
        const sub = searchRoute(route.subMenu);
        if (sub) return sub;
      }
    }
    return null;
  };
  return searchRoute(routes);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [sectionPermissions, setSectionPermissions] = useState([]);

  const navigate = useNavigate();
  const location = useLocation();

  /* =========================
     INIT AUTH (encrypted)
  ========================= */
  useEffect(() => {
    const init = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("No token");

        const storedUser = await getEncryptedUser();
        if (!storedUser) throw new Error("No user");

        setUser(storedUser);
        window.globalUser = storedUser;
      } catch {
        handleUnauthenticated();
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  /* =========================
     ROUTE GUARD
  ========================= */
  useEffect(() => {
    const currentRoute = findCurrentRoute(location.pathname);
    const isPublic = !currentRoute || currentRoute.validatePermission === false;

    if (user && location.pathname === "/login") {
      navigate(defaultRedirect, { replace: true });
      return;
    }

    if (!user && !loading && !isPublic) {
      navigate("/login", { replace: true });
    }
  }, [user, loading, location, navigate]);

  /* =========================
     UNAUTH HANDLER
  ========================= */
  const handleUnauthenticated = async () => {
    localStorage.removeItem("token");
    await clearEncryptedAuthUser();

    setUser(null);
    setSectionPermissions([]);
    setLoadingPermissions(false);
    window.globalUser = null;
  };

  /* =========================
     LOGIN
  ========================= */
  const login = async (credentials) => {
    try {
      const response = await apiService.post("/login", credentials);

      if (!response?.status) {
        return {
          status: false,
          message: response?.errors || response?.message || "Login error",
          code: response?.code,
        };
      }

      const userData = response.data.user;
      const token = response.data.token;

      localStorage.setItem("token", token);
      await setEncryptedUser(userData);

      setUser(userData);
      window.globalUser = userData;

      window.location.href = defaultRedirect;
      return response;
    } catch (err) {
      return {
        status: false,
        message: err.message || "No se pudo conectar al servidor",
      };
    }
  };

  /* =========================
     LOGOUT
  ========================= */
  const logout = async (reason = "logout") => {
    try {
      await apiService.post("/logout", { reason });
    } finally {
      await handleUnauthenticated();
      navigate("/login", { replace: true });
    }
  };

  /* =========================
     GLOBAL UNAUTH EVENT
  ========================= */
  useEffect(() => {
    const onUnauth = async () => {
      await handleUnauthenticated();
      navigate("/login", { replace: true });
    };

    window.addEventListener("auth:unauthenticated", onUnauth);
    return () =>
      window.removeEventListener("auth:unauthenticated", onUnauth);
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        loadingPermissions,
        sectionPermissions,
        setSectionPermissions,
        setLoadingPermissions,
        handleUnauthenticated,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
