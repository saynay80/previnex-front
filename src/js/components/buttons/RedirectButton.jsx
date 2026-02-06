import React from "react";
import { useNavigate } from "react-router-dom";

export default function RedirectButton({
  label,
  to,
  icon,
  param,
  className = "",
  width = "w-auto",
  border = "br-10",
  type = "button",
  disabled = false,
}) {
  const navigate = useNavigate();

  const handleMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (param) {
      const value = typeof param === "object" ? JSON.stringify(param) : param;
      localStorage.setItem("redirectParam", value);
    }

    navigate(to);
  };

  return (
    <button
      type={type}
      className={`fw-bold d-flex align-items-center justify-content-center gap-2 ${border} ${width} ${className} ${
        disabled ? "opacity-50" : ""
      }`}
      onMouseDown={!disabled ? handleMouseDown : undefined}
      disabled={disabled}
    >
      {icon && <i className={icon}></i>}
      {label}
    </button>
  );
}
