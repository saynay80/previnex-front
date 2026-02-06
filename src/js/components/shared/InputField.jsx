import React, { useState, forwardRef } from "react";

const InputField = ({
  type,
  name,
  id,
  label,
  value,
  onChange,
  placeholder,
  validationState,
  customValue,
  disabled,
  forwardedRef,
  onlyIntegers = false,
  allowDecimals = false,
  feedbackMessage,
  feedbackMessages,
  required = false,
  icon = null,
  validationType,
  ...rest
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputValue = customValue !== undefined ? customValue : value;

  const isNumericField = type === "number";
  const isTextArea = type === "textarea";

  const displayType =
    isNumericField
      ? "text"
      : type === "password" && showPassword
      ? "text"
      : type;

  const isIntegerOnly = onlyIntegers && !allowDecimals;

  const getCleanNumericValue = (inputValue) => {
    if (inputValue === "" || inputValue === null || inputValue === undefined)
      return "";

    let stringValue = inputValue.toString();

    if (isIntegerOnly) {
      return stringValue.replace(/[^\d]/g, "");
    }

    if (allowDecimals) {
      let cleaned = stringValue.replace(/[^\d.]/g, "");
      const dotCount = (cleaned.match(/\./g) || []).length;
      if (dotCount > 1) {
        const firstDotIndex = cleaned.indexOf(".");
        cleaned =
          cleaned.substring(0, firstDotIndex + 1) +
          cleaned.substring(firstDotIndex + 1).replace(/\./g, "");
      }
      if (/^\.+$/.test(cleaned)) {
        return "";
      }
      return cleaned;
    }

    return stringValue.replace(/[^\d]/g, "");
  };

  const handleChange = (event) => {
    if (!onChange) return;

    let newValue = event.target.value;

    if (isNumericField) {
      const cleanedValue = getCleanNumericValue(newValue);
      event.target.value = cleanedValue;

      const newEvent = {
        ...event,
        target: {
          ...event.target,
          value: cleanedValue,
          name: name,
        },
      };
      onChange(newEvent);
    } else {
      onChange(event);
    }
  };

  const handleKeyPress = (event) => {
    if (!isNumericField) return;

    const key = event.key;
    const currentValue = event.target.value;

    if (
      [
        "Backspace",
        "Delete",
        "Tab",
        "Escape",
        "Enter",
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(key)
    ) {
      return;
    }

    if (key >= "0" && key <= "9") {
      return;
    }

    if (isIntegerOnly && key === ".") {
      event.preventDefault();
      return;
    }

    if (allowDecimals && key === "." && !currentValue.includes(".")) {
      return;
    }

    if (event.ctrlKey || event.metaKey) {
      return;
    }

    event.preventDefault();
  };

  const handlePaste = (event) => {
    if (!isNumericField) return;

    event.preventDefault();
    const pastedData = event.clipboardData.getData("text");
    const cleanedValue = getCleanNumericValue(pastedData);
    document.execCommand("insertText", false, cleanedValue);
  };

  const handleBlur = (event) => {
    if (!isNumericField || !event.target.value) return;

    let cleanedValue = event.target.value;

    if (allowDecimals && !isIntegerOnly) {
      if (cleanedValue.startsWith(".")) {
        cleanedValue = "0" + cleanedValue;
      }
      if (cleanedValue.endsWith(".")) {
        cleanedValue = cleanedValue.slice(0, -1);
      }
    }

    if (cleanedValue !== event.target.value) {
      event.target.value = cleanedValue;
      if (onChange) {
        const newEvent = {
          ...event,
          target: {
            ...event.target,
            value: cleanedValue,
            name: name,
          },
        };
        onChange(newEvent);
      }
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const allMessages = [];
  if (feedbackMessage) allMessages.push(feedbackMessage);
  if (Array.isArray(feedbackMessages)) allMessages.push(...feedbackMessages);
  else if (typeof feedbackMessages === "string")
    allMessages.push(feedbackMessages);

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === "string") {
      return <i className={icon} />;
    }
    // Si ya es un elemento JSX, lo usamos directamente
    return icon;
  };

  return (
    <div className="input-field-wrapper w-100">
      {type !== "hidden" && (
        <label
          htmlFor={id}
          className={`input-top-label ${validationState || ""}`}
        >
          {icon && (
            <span className="input-label-icon">
              {renderIcon()}
            </span>
          )}
          <span className="input-label-text">
            {label}
            {required && (
              <span className="input-label-required" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </label>
      )}

      <div className="input-group">
        {isTextArea ? (
          <textarea
            ref={forwardedRef}
            name={name}
            id={id}
            {...(onChange
              ? {
                  value: inputValue,
                  onChange: handleChange,
                  onBlur: isNumericField ? handleBlur : undefined,
                }
              : {
                  defaultValue: inputValue,
                })}
            placeholder={placeholder}
            className={`form-control br-10 p-3 ${validationState || ""}`}
            disabled={disabled}
            required={required}
            {...rest}
          />
        ) : (
          <>
            <input
              ref={forwardedRef}
              type={displayType}
              name={name}
              id={id}
              inputMode={
                isNumericField ? (isIntegerOnly ? "numeric" : "decimal") : "text"
              }
              {...(onChange
                ? {
                    value: inputValue,
                    onChange: handleChange,
                    onKeyPress: isNumericField ? handleKeyPress : undefined,
                    onPaste: isNumericField ? handlePaste : undefined,
                    onBlur: isNumericField ? handleBlur : undefined,
                  }
                : {
                    defaultValue: inputValue,
                  })}
              placeholder={placeholder}
              className={`form-control br-10 p-3 ${validationState || ""}`}
              disabled={disabled}
              required={required}
              {...rest}
            />

            {type === "password" && (
              <button
                type="button"
                className="eye_password"
                onClick={togglePasswordVisibility}
              >
                <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} />
              </button>
            )}
          </>
        )}
      </div>

      {allMessages.length > 0 && (
        <div className="field-messages">
          {allMessages.map((msg, idx) => (
            <div
              key={`${name}-msg-${idx}`}
              className={`field-message ${
                validationState === "is-invalid"
                  ? "field-message-error"
                  : validationState === "is-valid"
                  ? "field-message-success"
                  : ""
              }`}
            >
              {msg}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default forwardRef((props, ref) => (
  <InputField {...props} forwardedRef={ref} />
));
