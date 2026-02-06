import { useState, useEffect } from "react";

const useValidation = (fields, data) => {
    const [validationStates, setValidationStates] = useState({});
    const [cleanedValues, setCleanedValues] = useState({});
    const [validationHints, setValidationHints] = useState({});

    const sanitizeValue = (value) => {
        if (value === null || value === undefined) return "";
        if (typeof value !== "string") value = String(value);
        return value.replace(/['"´`]/g, "");
    };

    const cleanValue = (value, validationType) => {
        if (validationType === "checkboxRequired") return value === true;
        value = sanitizeValue(value);
        switch (validationType) {
            case "onlyLetters":
                return value.replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ\s]/g, "");
            case "onlyLettersNoAccents":
                return value
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/[^A-Za-z\s]/g, "");
            case "onlyNumbers":
                return value.replace(/[^0-9]/g, "");
            case "integer":
                return value.replace(/[^0-9-]/g, "");
            case "float":
            case "double":
                return value.replace(/[^0-9.-]/g, "");
            case "alphanumeric":
                return value.replace(/[^A-Za-z0-9ÁÉÍÓÚáéíóúñÑ\s]/g, "");
            case "email":
                return value.replace(/[^A-Za-z0-9@._-]/g, "");
            case "noSpecialChars":
                return value.replace(/[^A-Za-z0-9\s]/g, "");
            case "safeText":
                return value.replace(/[^A-Za-z0-9ÁÉÍÓÚáéíóúñÑ\s\s.,;:_-]/g, "");
            case "textWithSymbols":
                return value.replace(
                    /[^A-Za-z0-9ÁÉÍÓÚáéíóúñÑ\s.,;:_@!#$%^&*()+=?/<>-]/g,
                    ""
                );
            case "rfc":
                return value.toUpperCase().replace(/[^A-ZÑ&0-9]/g, "");
            case "curp":
                return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
            case "selectRequired":
                return value;
            case "strongPassword":
                return value;
            default:
                return value;
        }
    };

    const validateEmailFormat = (email) => {
        if (!email || typeof email !== "string") return false;
        if (!/^[a-zA-Z]/.test(email)) return false;
        if (/["'`\/\\]/.test(email)) return false;
        const atCount = (email.match(/@/g) || []).length;
        if (atCount !== 1) return false;
        const emailRegex =
            /^[a-zA-Z][a-zA-Z0-9._-]*@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    // RFC genéricos SAT
    const GENERIC_RFCS = ["XAXX010101000", "XEXX010101000"];

    const validateRfcFormat = (rfc) => {
        if (!rfc || typeof rfc !== "string") return false;

        const cleaned = rfc.toUpperCase().trim();

        // Aceptar RFC genéricos
        if (GENERIC_RFCS.includes(cleaned)) return true;

        // Formato general RFC: 3-4 letras, 6 dígitos fecha, 3 alfanuméricos
        const regex = /^([A-ZÑ&]{3,4})(\d{2})(\d{2})(\d{2})([A-Z0-9]{3})$/;
        const match = cleaned.match(regex);
        if (!match) return false;

        const month = parseInt(match[3], 10);
        const day = parseInt(match[4], 10);

        if (month < 1 || month > 12) return false;
        if (day < 1 || day > 31) return false;

        return true;
    };

    // CURP genéricos (extranjeros, hombre/mujer)
    const GENERIC_CURPS = ["XEXX010101HNEXXXA4", "XEXX010101MNEXXXA8"];

    const validateCurpFormat = (curp) => {
        if (!curp || typeof curp !== "string") return false;

        const cleaned = curp.toUpperCase().trim();

        // Aceptar CURPs genéricas
        if (GENERIC_CURPS.includes(cleaned)) return true;

        // Formato general CURP: 4 letras, 6 dígitos fecha, 1 letra sexo, 5 letras, 2 alfanuméricos
        // (regla relajada para ser más tolerantes)
        const regex = /^([A-Z]{4})(\d{2})(\d{2})(\d{2})([HM])([A-Z]{5})([0-9A-Z]{2})$/;
        const match = cleaned.match(regex);
        if (!match) return false;

        const month = parseInt(match[3], 10);
        const day = parseInt(match[4], 10);

        if (month < 1 || month > 12) return false;
        if (day < 1 || day > 31) return false;

        return true;
    };

    const getStrongPasswordRules = (pwd) => {
        const cleaned = pwd || "";
        const minLength = cleaned.length >= 12;
        const twoNumbers = (cleaned.match(/\d/g) || []).length >= 2;
        const twoUpper = (cleaned.match(/[A-Z]/g) || []).length >= 2;
        const twoLower = (cleaned.match(/[a-z]/g) || []).length >= 2;
        const twoSpecial = (cleaned.match(/[^A-Za-z0-9]/g) || []).length >= 2;

        let noPersonal = true;
        const fullNameParts = [
            data?.name || "",
            data?.last_name || "",
            data?.second_last_name || "",
        ].filter(Boolean);

        for (const part of fullNameParts) {
            if (part && cleaned.toLowerCase().includes(part.toLowerCase())) {
                noPersonal = false;
                break;
            }
        }

        return {
            minLength,
            twoUpper,
            twoLower,
            twoNumbers,
            twoSpecial,
            noPersonal,
        };
    };

    const validateField = (
        name,
        value,
        validationType,
        required,
        fieldType = null,
        minLength = null,
        maxLength = null
    ) => {
        let isValid = true;
        let cleanedValue = cleanValue(value, validationType);
        const trimmed =
            typeof cleanedValue === "string" ? cleanedValue.trim() : cleanedValue;

        if (validationType === "checkboxRequired") {
            isValid = cleanedValue;
        } else if (
            required &&
            !trimmed &&
            fieldType !== "hidden" &&
            validationType !== "strongPassword"
        ) {
            isValid = false;
        } else if (validationType === "email" && trimmed) {
            isValid = validateEmailFormat(cleanedValue);
        } else if (validationType === "email" && required && !trimmed) {
            isValid = false;
        } else if (validationType === "rfc" && trimmed) {
            isValid = validateRfcFormat(cleanedValue);
        } else if (validationType === "rfc" && required && !trimmed) {
            isValid = false;
        } else if (validationType === "curp" && trimmed) {
            isValid = validateCurpFormat(cleanedValue);
        } else if (validationType === "curp" && required && !trimmed) {
            isValid = false;
        } else if (validationType === "strongPassword") {
            const rules = getStrongPasswordRules(cleanedValue);
            setValidationHints((prev) => ({
                ...prev,
                [name]: rules,
            }));
            if (!trimmed) {
                isValid = true;
            } else {
                isValid = Object.values(rules).every(Boolean);
            }
        }

        if (minLength && trimmed.length < minLength && trimmed.length > 0) {
            isValid = false;
        }
        if (maxLength && cleanedValue.length > maxLength) {
            cleanedValue = cleanedValue.slice(0, maxLength);
            isValid = false;
        }

        setValidationStates((prevState) => ({
            ...prevState,
            [name]:
                validationType === "checkboxRequired"
                    ? isValid
                        ? "is-valid"
                        : "is-invalid"
                    : isValid
                        ? trimmed
                            ? "is-valid"
                            : ""
                        : "is-invalid",
        }));

        setCleanedValues((prevValues) => ({
            ...prevValues,
            [name]:
                validationType === "checkboxRequired" ? cleanedValue : cleanedValue,
        }));

        return validationType === "checkboxRequired" ? cleanedValue : cleanedValue;
    };

    useEffect(() => {
        const initialCleanedValues = {};
        const initialValidationStates = {};
        const initialHints = {};

        fields.forEach((field) => {
            if (field.type === "composite" && field.subFields) {
                field.subFields.forEach((sub) => {
                    const value =
                        sub.customValue !== undefined
                            ? sub.customValue
                            : data[sub.name] !== undefined
                                ? data[sub.name]
                                : "";
                    const cleanedValue = cleanValue(value, sub.validationType);
                    initialCleanedValues[sub.name] = cleanedValue;

                    let initialValidation = "";
                    if (cleanedValue) {
                        if (sub.validationType === "email") {
                            initialValidation = validateEmailFormat(cleanedValue)
                                ? "is-valid"
                                : "is-invalid";
                        } else if (sub.validationType === "rfc") {
                            initialValidation = validateRfcFormat(cleanedValue)
                                ? "is-valid"
                                : "is-invalid";
                        } else if (sub.validationType === "curp") {
                            initialValidation = validateCurpFormat(cleanedValue)
                                ? "is-valid"
                                : "is-invalid";
                        } else if (sub.validationType === "checkboxRequired") {
                            initialValidation = cleanedValue ? "is-valid" : "";
                        } else if (sub.validationType === "strongPassword") {
                            const rules = getStrongPasswordRules(cleanedValue);
                            initialHints[sub.name] = rules;
                            initialValidation = Object.values(rules).every(Boolean)
                                ? "is-valid"
                                : "is-invalid";
                        } else {
                            initialValidation = "is-valid";
                        }
                        if (
                            sub.minLength &&
                            cleanedValue.length < sub.minLength &&
                            cleanedValue.length > 0
                        ) {
                            initialValidation = "is-invalid";
                        }
                        if (sub.maxLength && cleanedValue.length > sub.maxLength) {
                            initialValidation = "is-invalid";
                        }
                    } else if (sub.validationType === "strongPassword") {
                        initialHints[sub.name] = getStrongPasswordRules("");
                        initialValidation = "";
                    } else if (
                        sub.required &&
                        sub.type !== "hidden" &&
                        sub.validationType !== "strongPassword"
                    ) {
                        initialValidation = "is-invalid";
                    }

                    initialValidationStates[sub.name] = initialValidation;
                });

                const allOk = field.subFields.every((sub) => {
                    const st = initialValidationStates[sub.name];
                    return st === "is-valid" || st === "";
                });
                initialValidationStates[field.name] = allOk ? "" : "is-invalid";
            } else {
                const value =
                    field.customValue !== undefined
                        ? field.customValue
                        : data[field.name] !== undefined
                            ? data[field.name]
                            : field.type === "checkbox"
                                ? false
                                : "";
                const cleanedValue = cleanValue(value, field.validationType);
                initialCleanedValues[field.name] = cleanedValue;

                let initialValidation = "";
                if (cleanedValue) {
                    if (field.validationType === "email") {
                        initialValidation = validateEmailFormat(cleanedValue)
                            ? "is-valid"
                            : "is-invalid";
                    } else if (field.validationType === "rfc") {
                        initialValidation = validateRfcFormat(cleanedValue)
                            ? "is-valid"
                            : "is-invalid";
                    } else if (field.validationType === "curp") {
                        initialValidation = validateCurpFormat(cleanedValue)
                            ? "is-valid"
                            : "is-invalid";
                    } else if (field.validationType === "checkboxRequired") {
                        initialValidation = cleanedValue ? "is-valid" : "";
                    } else if (field.validationType === "strongPassword") {
                        const rules = getStrongPasswordRules(cleanedValue);
                        initialHints[field.name] = rules;
                        initialValidation = Object.values(rules).every(Boolean)
                            ? "is-valid"
                            : "is-invalid";
                    } else {
                        initialValidation = "is-valid";
                    }

                    if (
                        field.minLength &&
                        cleanedValue.length < field.minLength &&
                        cleanedValue.length > 0
                    ) {
                        initialValidation = "is-invalid";
                    }
                    if (field.maxLength && cleanedValue.length > field.maxLength) {
                        initialValidation = "is-invalid";
                    }
                } else if (field.validationType === "strongPassword") {
                    initialHints[field.name] = getStrongPasswordRules("");
                    initialValidation = "";
                } else if (
                    field.required &&
                    field.type !== "hidden" &&
                    field.validationType !== "strongPassword"
                ) {
                    initialValidation = "is-invalid";
                }

                initialValidationStates[field.name] = initialValidation;
            }
        });

        setCleanedValues(initialCleanedValues);
        setValidationStates(initialValidationStates);
        setValidationHints(initialHints);
    }, [fields, data]);

    const isFormValid = () => {
        return Object.values(validationStates).every(
            (state) => state === "is-valid" || state === ""
        );
    };

    const hasInvalidFields = () => {
        return Object.values(validationStates).some(
            (state) => state === "is-invalid"
        );
    };

    return {
        validationStates,
        cleanedValues,
        validationHints,
        validateField,
        isFormValid,
        hasInvalidFields,
    };
};

export default useValidation;
