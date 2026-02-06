import React, { useEffect, useState, useRef } from "react";
import apiService from "@/services/apiService";

const SelectField = ({
  name,
  id,
  label,
  endpoint,
  value,
  onChange,
  validationState = "",
  customValue,
  disabled = false,
  icon = null,
  method = "GET",
  payload = null,
}) => {
  const [options, setOptions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectValue = customValue !== undefined ? customValue : value;

  useEffect(() => {
    if (!endpoint) return;

    const upperMethod = method.toUpperCase();
    let request;

    if (upperMethod === "POST") {
      request = apiService.post(endpoint, payload || {});
    } else {
      request = apiService.get(endpoint);
    }

    request
      .then((response) => {
        if (response?.data && Array.isArray(response.data)) setOptions(response.data);
        else if (Array.isArray(response)) setOptions(response);
        else return apiService.getRaw(endpoint).then(setOptions);
      })
      .catch(() => setOptions([]));
  }, [endpoint, method, JSON.stringify(payload || {})]);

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

  const filteredOptions = options.filter((option) =>
    option.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedOption = options.find(
    (option) => option.id?.toString() === selectValue?.toString()
  );

  const handleOptionSelect = (optionValue) => {
    onChange(name, optionValue.toString());
    setIsDropdownOpen(false);
  };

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
          className={`input-top-label ${validationState || ""}`}
          htmlFor={id || name}
        >
          {icon && <span className="input-label-icon">{renderIcon()}</span>}
          <span className="input-label-text">{label}</span>
        </label>
      )}

      <div className="custom-select-wrapper">
        <div
          className={`form-select br-10 p-3 tx-center ${validationState}`}
          onClick={(e) => {
            e.stopPropagation();
            if (disabled) return;
            setIsDropdownOpen((v) => !v);
            setSearchTerm("");
          }}
        >
          {selectedOption ? selectedOption.name : "Seleccione una opción"}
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
                filteredOptions.map((option) => (
                  <div
                    key={option.id}
                    className="dropdown-option br-10 m-2"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOptionSelect(option.id);
                    }}
                  >
                    {option.name}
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
    </div>
  );
};

export default SelectField;
