import React, { useState, useEffect } from "react";
import LoginForm from "@/components/forms/LoginForm";
import { useAuth } from "@/contexts/AuthContext";
import SweetAlert from "@/components/sweet/SweetAlert";
import { useLoginConfig } from "./LoginConfig";
import { useNavigate } from "react-router-dom";
import ContentLoader from "@/components/loaders/ContentLoader";

export default function Login() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const clearStorage = () => {
      localStorage.clear();
      document.cookie.split(";").forEach((cookie) => {
        const name = cookie.split("=")[0].trim();
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      });
    };

    const load = async () => {
      const cfg = await useLoginConfig();
      setConfig(cfg);
    };

    clearStorage();
    load();
  }, []);

  const handleLogin = async (formData) => {
    if (!config) return;

    setLoading(true);
    try {
      const response = await login(formData);

      if (!response.status) {
        let text = config?.authText?.messages?.["error-unexpected"];
        if (response?.code === 401) text = config?.authText?.messages?.["error-password"];
        else if (response?.code === 404) text = config?.authText?.messages?.["error-user"];
        else if (typeof response?.message === "string") text = response.message;

        SweetAlert("error", {
          title: config?.authText?.messages?.["error-title"],
          text,
        });
        return;
      }

      SweetAlert("success", {
        title: config?.authText?.messages?.["success-title"],
        text: config?.authText?.messages?.["success-text"],
      }).then(() => {
        navigate("/", { replace: true });
      });
    } catch {
      SweetAlert("error", {
        title: config?.authText?.messages?.["error-title"],
        text: config?.authText?.messages?.["error-server"],
      });
    } finally {
      setLoading(false);
    }
  };

  if (!config || loading) {
    return <ContentLoader />;
  }

  return (
    <LoginForm
      fields={config.loginFields}
      buttons={config.loginButtons}
      authText={config.authText}
      onSubmit={handleLogin}
    />
  );
}
