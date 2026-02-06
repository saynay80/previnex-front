import React from "react";

export default function Button({ label, onClick, className = "", icon, width = "w-auto",  border = "br-5", type = "button", disabled = false }) {
  return (
    <button
      type={type}
      className={`btn btn-primary rounded-pill  d-flex align-items-center justify-content-center ${border} ${width} ${className}`} 
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className="d-flex me-1 align-items-center">{icon}</span>}
      {label}
    </button>
  );
}
