import React, { useEffect, useState } from "react";
import Parallax from "parallax-js";
import "@/../assets/css/components/not_fount.css";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const NotFound = () => {
  const [translations, setTranslations] = useState({
    message: "¡Uy! Parece que te has perdido.",
    subtitle: "¡Regresa a la página de inicio si te atreves!",
    button: "¡Inicio!"
  });

  useEffect(() => {
    const loadTranslations = async () => {
      try {
        const languageId = await useModuleTranslations();
        const data = await loadModuleJson("notFount", languageId);
        setTranslations({
          message: data.message || "¡Uy! Parece que te has perdido.",
          subtitle: data.subtitle || "¡Regresa a la página de inicio si te atreves!",
          button: data.button || "¡Inicio!"
        });
      } catch (error) {
        console.error("Error loading translations:", error);
      }
    };

    loadTranslations();
  }, []);

  useEffect(() => {
    const scene = document.getElementById("scene");
    new Parallax(scene);

    const timer = setTimeout(() => {
      window.location.href = "/dashboard";
    }, 30000); 

    return () => clearTimeout(timer); 
  }, []);

  return (
    <section className="wrapper" style={{ minHeight: "100vh" }}>
      <div className="container">
        <div id="scene" className="scene" data-hover-only="false">
          <div className="circle" data-depth="1.2"></div>

          <div className="one" data-depth="0.9">
            <div className="content">
              <span className="piece"></span>
              <span className="piece"></span>
              <span className="piece"></span>
            </div>
          </div>

          <div className="two" data-depth="0.6">
            <div className="content">
              <span className="piece"></span>
              <span className="piece"></span>
              <span className="piece"></span>
            </div>
          </div>

          <div className="three" data-depth="0.4">
            <div className="content">
              <span className="piece"></span>
              <span className="piece"></span>
              <span className="piece"></span>
            </div>
          </div>

          <p className="p404" data-depth="0.5">404</p>
          <p className="p404" data-depth="0.1">404</p>
        </div>

        <div className="text">
          <article>
            <p>{translations.message} <br />{translations.subtitle}</p>
            <button onClick={() => window.location.href = "/dashboard"}>
              {translations.button}
            </button>
          </article>
        </div>
      </div>
    </section>
  );
};

export default NotFound;