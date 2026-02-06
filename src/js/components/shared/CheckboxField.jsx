import React from "react";

const toBoolean = (val) => {
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val === 1;
  if (typeof val === "string") return ["1", "true", "yes"].includes(val.toLowerCase());
  return false;
};

const CheckboxField = ({ name, id, label, value, icon, onChange }) => {
  const isChecked = toBoolean(value);

  return (
    <div
      className={`checkbox-card ${isChecked ? "selected" : ""}`}
      onClick={() => onChange(name, !isChecked)}
    >
      <div className="checkbox-icon">
        <i className={icon} style={{ color: isChecked ? "var(--w)" : "var(--b)" }}></i>
      </div>
      <div className="checkbox-label">{label}</div>
      <div className="checkbox-check">
        {isChecked && <i className="bi bi-check-circle-fill"></i>}
      </div>
    </div>
  );
};

export default CheckboxField;
