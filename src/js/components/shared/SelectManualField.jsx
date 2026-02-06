import React, { useState, useRef, useEffect } from "react";

const SelectManualField = ({
  name,
  id,
  label,
  options = [],
  value,
  onChange,
  validationState = "",
  disabled = false,
  icon = null,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find(
    (opt) => opt.value?.toString() === value?.toString()
  );

  const filteredOptions = options.filter((opt) =>
    opt.label?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOptionSelect = (optionValue) => {
    onChange(name, optionValue.toString());
    setIsDropdownOpen(false);
  };

  useEffect(() => {
    const handlePointerDownOutside = (event) => {
      const path = event.composedPath ? event.composedPath() : [];
      if (
        dropdownRef.current &&
        (dropdownRef.current.contains(event.target) ||
          path.includes(dropdownRef.current))
      ) {
        return;
      }
      setIsDropdownOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDownOutside, true);
    return () =>
      document.removeEventListener("pointerdown", handlePointerDownOutside, true);
  }, []);

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === "string") {
      return <i className={icon} />;
    }
    return icon;
  };

  return (
    <div
      className={`select-container ${isDropdownOpen ? "open" : ""}`}
      ref={dropdownRef}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {label && (
        <label
          htmlFor={id || name}
          className={`input-top-label ${validationState || ""}`}
        >
          {icon && <span className="input-label-icon">{renderIcon()}</span>}
          <span className="input-label-text">{label}</span>
        </label>
      )}

      <div
        className={`form-select br-10 p-3 tx-center ${validationState}`}
        onClick={(e) => {
          e.stopPropagation();
          if (disabled) return;
          setIsDropdownOpen((v) => !v);
          setSearchTerm("");
        }}
      >
        {selectedOption ? selectedOption.label : "Seleccione una opción"}
      </div>

      {isDropdownOpen && (
        <div
          className="custom-dropdown tx-center"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {filteredOptions.length > 4 && (
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="custom-select-input tx-center w-100 p-2 mb-2"
              autoFocus
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            />
          )}

          <div className="dropdown-options">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt.value?.toString()}
                  className="dropdown-option br-10 m-2"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOptionSelect(opt.value);
                  }}
                >
                  {opt.label}
                </div>
              ))
            ) : (
              <div className="dropdown-option disabled">
                No se encontraron resultados
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectManualField;
