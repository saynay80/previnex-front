import React from "react";

const EmptyState = ({
  icon = "bi bi-inbox",
  title = "Sin resultados",
  description = "No hay registros disponibles.",
  children = null,
}) => {
  return (
    <div
      className="empty-state text-center d-flex flex-column align-items-center justify-content-center"
      style={{ minHeight: "260px" }}
    >
      <div className="mb-3">
        <i className={`${icon} fs-1 text-muted`} />
      </div>
      <h5 className="mb-2">{title}</h5>
      {description && (
        <p className="text-muted mb-3" style={{ maxWidth: 420 }}>
          {description}
        </p>
      )}
      {children}
    </div>
  );
};

export default EmptyState;
