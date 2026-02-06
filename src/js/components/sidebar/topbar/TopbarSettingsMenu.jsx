import React, { useMemo } from "react";

const TopbarSettingsMenu = ({ onGoProfile, onLogout, texts = {}, userLabel = "Usuario" }) => {
  const items = useMemo(
    () => [
      {
        key: "profile",
        icon: "bi bi-person-circle",
        label: texts.profile || "Perfil",
        onClick: onGoProfile,
        tone: "default",
      },
      {
        key: "logout",
        icon: "bi bi-box-arrow-right",
        label: texts.logout || "Cerrar sesión",
        onClick: onLogout,
        tone: "danger",
      },
    ],
    [onGoProfile, onLogout, texts]
  );

  return (
    <div className="topbar-menu">
      <div className="topbar-menu__header">
        <div className="topbar-menu__title">Opciones</div>
        <div className="topbar-menu__subtitle">@{userLabel}</div>
      </div>

      <div className="topbar-menu__spacer" />

      <div className="topbar-menu__list">
        {items.map((it) => (
          <button
            key={it.key}
            type="button"
            className={`topbar-menu__item ${it.tone === "danger" ? "is-danger" : ""}`}
            onClick={it.onClick}
          >
            <span className="topbar-menu__left">
              <span className={`topbar-menu__icon ${it.tone === "danger" ? "is-danger" : ""}`}>
                <i className={it.icon} />
              </span>
              <span className="topbar-menu__label">{it.label}</span>
            </span>
            <span className="topbar-menu__chev">
              <i className="bi bi-chevron-right" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TopbarSettingsMenu;
