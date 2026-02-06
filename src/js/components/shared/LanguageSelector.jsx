import React, { useEffect, useRef, useState } from "react";
import apiService from "@/services/apiService";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { loadModuleJson } from "@/../i18n/loader";

const LanguageSelector = () => {
  const [languages, setLanguages] = useState([]);
  const [open, setOpen] = useState(false);
  const [texts, setTexts] = useState({});
  const buttonRef = useRef(null);

  const selectedId = window.globalUser?.language_id || 2;

  const langIcons = {
    1: "🇲🇽",
    2: "🇺🇸",
  };

  useEffect(() => {
    (async () => {
      const langId = await useModuleTranslations();
      const langText = await loadModuleJson("language-selector", langId);
      setTexts(langText["language-selector"]);

      setLanguages([
        { id: 1, name: langText["language-selector"].spanish, icon: "🇲🇽" },
        { id: 2, name: langText["language-selector"].english, icon: "🇺🇸" },
      ]);
    })();
  }, []);

  const handleLanguageChange = async (id) => {
    if (id === selectedId) return;

    const res = await apiService.put("/users/language", { language_id: id });
    if (res.status) {
      window.globalUser.language_id = id;
      window.location.reload();

    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (buttonRef.current && !buttonRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div className="position-relative ms-3" ref={buttonRef} >
      {<button
        onClick={() => setOpen(!open)}
        className="btn"
        title={texts.select_language}
      >
        <i className="bi bi-translate fs-5" />
      </button>}

      {open && (
        <div className="position-absolute bg-white shadow p-2 rounded" style={{ top: "75px",  right: "-180px", zIndex: 999 }}>
          {languages.map((lang) => (
            <button
              key={lang.id}
              onClick={() => handleLanguageChange(lang.id)}
              className={`dropdown-item d-flex align-items-center gap-2 ${selectedId === lang.id ? "active" : ""}`}
              style={{ minWidth: "140px" }}
            >
              <span style={{ fontSize: "1.2rem" }}>{lang.icon}</span>
              <span>{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
