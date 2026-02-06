import React from "react";

const EmptyState = ({ icon, title, subtitle }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-muted">
      {icon && <i className={`${icon} fs-1 mb-3`} />}
      <h6 className="fw-semibold">{title}</h6>
      {subtitle && <small>{subtitle}</small>}
    </div>
  );
};

export default EmptyState;
