import React, { useEffect, useRef } from "react";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import SelectManualField from "@/components/shared/SelectManualField";
import CheckboxField from "@/components/shared/CheckboxField";
import useValidation from "@/hooks/global/useValidation";
import PasswordRulesLegend from "@/components/shared/PasswordRulesLegend.jsx";

const toBoolean = (val) => {
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val === 1;
  if (typeof val === "string")
    return ["1", "true", "yes"].includes(val.toLowerCase());
  return false;
};

const DynamicEditForm = ({
  fields = [],
  data = {},
  onChange,
  onValidationChange,
  disabled = false,
  forceDisabled = false,
  formMode = "edit",
}) => {
  const {
    validationStates,
    validationHints = {},
    cleanedValues,
    validateField,
    isFormValid,
    hasInvalidFields,
  } = useValidation(fields, data);

  const isDisabled = forceDisabled ? true : disabled;

  const didInitValidateRef = useRef(false);

  useEffect(() => {
    if (didInitValidateRef.current) return;
    didInitValidateRef.current = true;

    fields.forEach((field) => {
      let value =
        field.customValue !== undefined
          ? field.customValue
          : data[field.name] || "";

      if (field.validationType === "strongPassword" && formMode === "create") {
        validateField(
          field.name,
          value,
          field.validationType,
          field.required,
          field.type,
          field.minLength,
          field.maxLength
        );
        return;
      }

      if (value !== "") {
        validateField(
          field.name,
          value,
          field.validationType,
          field.required,
          field.type,
          field.minLength,
          field.maxLength
        );
      }
    });
  }, [fields, formMode, data, validateField]);

  const lastValidationSigRef = useRef("");

  useEffect(() => {
    if (!onValidationChange) return;

    const payload = {
      isValid: isFormValid(),
      hasInvalidFields: hasInvalidFields(),
      validationStates,
    };

    const sig = JSON.stringify(payload);
    if (sig === lastValidationSigRef.current) return;

    lastValidationSigRef.current = sig;
    onValidationChange(payload);
  }, [validationStates, onValidationChange, isFormValid, hasInvalidFields]);

  return (
    <div>
      <div className="row">
        {fields.map((field) => {
          if (field.type === "composite") {
            return (
              <div
                key={field.name}
                className={`mb-3 col-md-${field.colSize || 12}`}
              >
                <label className="form-label">{field.label}</label>
                <div className="row">
                  {field.subFields.map((sub) => {
                    const subValue =
                      data[sub.name] !== undefined
                        ? data[sub.name]
                        : sub.customValue !== undefined
                        ? sub.customValue
                        : cleanedValues[sub.name] || "";

                    const colSize = sub.colSize
                      ? `col-md-${sub.colSize}`
                      : "col-md-12";

                    const handleSubChange = (name, value, option = null) => {
                      const updated = { ...data, [name]: value };
                      const compositeValue = field.compose(
                        Object.fromEntries(
                          field.subFields.map((s) => [
                            s.name,
                            updated[s.name] || "",
                          ])
                        )
                      );
                      onChange(field.name, compositeValue);
                      onChange(name, value);
                    };

                    return (
                      <div key={sub.name} className={`mb-3 ${colSize}`}>
                        {sub.type === "select" ? (
                          sub.endpoint && !sub.useManual ? (
                            <SelectField
                              name={sub.name}
                              id={sub.id}
                              label={sub.label}
                              endpoint={sub.endpoint}
                              value={subValue}
                              submitValueField={sub.submitValueField}
                              onChange={(name, value, option) =>
                                handleSubChange(name, value, option)
                              }
                              validationState={
                                validationStates[sub.name] || ""
                              }
                              disabled={isDisabled}
                              required={sub.required}
                              icon={sub.icon}
                            />
                          ) : (
                            <SelectManualField
                              name={sub.name}
                              id={sub.id}
                              label={sub.label}
                              options={sub.optionsManual || []}
                              value={subValue}
                              onChange={(name, value, option) =>
                                handleSubChange(name, value, option)
                              }
                              validationState={
                                validationStates[sub.name] || ""
                              }
                              disabled={isDisabled}
                              required={sub.required}
                              icon={sub.icon}
                            />
                          )
                        ) : (
                          <>
                            <InputField
                              type={sub.type}
                              name={sub.name}
                              id={sub.id}
                              label={sub.label}
                              value={subValue}
                              onChange={(e) => {
                                const { name, value } = e.target;
                                let newValue = value;
                                if (
                                  sub.maxLength &&
                                  newValue.length > sub.maxLength
                                ) {
                                  newValue = newValue.slice(0, sub.maxLength);
                                }
                                onChange(
                                  name,
                                  validateField(
                                    name,
                                    newValue,
                                    sub.validationType,
                                    sub.required,
                                    sub.type,
                                    sub.minLength,
                                    sub.maxLength
                                  )
                                );
                              }}
                              placeholder={sub.placeholder || ""}
                              validationState={
                                validationStates[sub.name] || ""
                              }
                              disabled={isDisabled}
                              minLength={sub.minLength}
                              maxLength={sub.maxLength}
                              max={
                                sub.type === "date"
                                  ? new Date().toISOString().split("T")[0]
                                  : undefined
                              }
                              data-date-end-date={
                                sub.type === "date" ? "0d" : undefined
                              }
                              data-max-date={
                                sub.type === "date"
                                  ? new Date().toISOString().split("T")[0]
                                  : undefined
                              }
                              onlyIntegers={sub.onlyIntegers}
                              allowDecimals={sub.allowDecimals}
                              required={sub.required}
                              icon={sub.icon} 
                            />

                            {formMode === "create" &&
                              sub.validationType === "strongPassword" && (
                                <PasswordRulesLegend
                                  rules={validationHints?.[sub.name] || {}}
                                />
                              )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          }

          let fieldValue =
            data[field.name] !== undefined
              ? data[field.name]
              : field.customValue !== undefined
              ? field.customValue
              : cleanedValues[field.name] || "";

          if (field.type === "checkbox") fieldValue = toBoolean(fieldValue);

          const colSize = field.colSize
            ? `col-md-${field.colSize}`
            : "col-md-12";

          return (
            <div key={field.name} className={`mb-3 ${colSize}`}>
              {field.type === "select" ? (
                field.endpoint && !field.useManual ? (
                  <SelectField
                    name={field.name}
                    id={field.id}
                    label={field.label}
                    endpoint={field.endpoint}
                    value={fieldValue}
                    submitValueField={field.submitValueField}
                    onChange={(name, value, option) => {
                      const submitKey = field.submitValueField || "id";
                      const submitValue = option ? option[submitKey] : value;
                      onChange(
                        name,
                        validateField(
                          name,
                          submitValue,
                          field.validationType,
                          field.required,
                          field.type,
                          field.minLength,
                          field.maxLength
                        )
                      );
                    }}
                    validationState={validationStates[field.name] || ""}
                    disabled={isDisabled}
                    required={field.required}
                    icon={field.icon}
                  />
                ) : (
                  <SelectManualField
                    name={field.name}
                    id={field.id}
                    label={field.label}
                    options={field.optionsManual || []}
                    value={fieldValue}
                    onChange={(name, value, option) => {
                      const submitKey = field.submitValueField || "id";
                      const submitValue = option ? option[submitKey] : value;
                      onChange(
                        name,
                        validateField(
                          name,
                          submitValue,
                          field.validationType,
                          field.required,
                          field.type,
                          field.minLength,
                          field.maxLength
                        )
                      );
                    }}
                    validationState={validationStates[field.name] || ""}
                    disabled={isDisabled}
                    required={field.required}
                    icon={field.icon} 
                  />
                )
              ) : field.type === "checkbox" ? (
                <CheckboxField
                  name={field.name}
                  id={field.id}
                  label={field.label}
                  value={fieldValue}
                  icon={field.icon}
                  onChange={(name, value) => {
                    onChange(
                      name,
                      validateField(
                        name,
                        value,
                        field.validationType,
                        field.required,
                        field.type,
                        field.minLength,
                        field.maxLength
                      )
                    );
                  }}
                  disabled={isDisabled}
                  required={field.required}
                />
              ) : (
                <>
                  <InputField
                    type={field.type}
                    name={field.name}
                    id={field.id}
                    label={field.label}
                    value={fieldValue}
                    onChange={(e) => {
                      const { name, value } = e.target;
                      let newValue = value;
                      if (field.maxLength && newValue.length > field.maxLength) {
                        newValue = newValue.slice(0, field.maxLength);
                      }
                      onChange(
                        name,
                        validateField(
                          name,
                          newValue,
                          field.validationType,
                          field.required,
                          field.type,
                          field.minLength,
                          field.maxLength
                        )
                      );
                    }}
                    placeholder={field.placeholder || ""}
                    validationState={validationStates[field.name] || ""}
                    disabled={isDisabled}
                    minLength={field.minLength}
                    maxLength={field.maxLength}
                    max={
                      field.type === "date"
                        ? new Date().toISOString().split("T")[0]
                        : undefined
                    }
                    data-date-end-date={
                      field.type === "date" ? "0d" : undefined
                    }
                    data-max-date={
                      field.type === "date"
                        ? new Date().toISOString().split("T")[0]
                        : undefined
                    }
                    onlyIntegers={field.onlyIntegers}
                    allowDecimals={field.allowDecimals}
                    required={field.required}
                    icon={field.icon}
                  />

                  {formMode === "create" &&
                    field.validationType === "strongPassword" && (
                      <PasswordRulesLegend
                        rules={validationHints?.[field.name] || {}}
                      />
                    )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DynamicEditForm;
