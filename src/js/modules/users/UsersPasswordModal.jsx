import React from "react";
import InputField from "@/components/shared/InputField";
import PasswordRulesLegend from "@/components/shared/PasswordRulesLegend";


import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("users", languageId, "labels");
const t = (key) => labels[key] || key;

const evaluatePasswordRules = (password = "", userInfo = {}) => {
    const p = password || "";

    const minLength = p.length >= 12;
    const twoUpper = (p.match(/[A-ZÁÉÍÓÚÑ]/g) || []).length >= 2;
    const twoLower = (p.match(/[a-záéíóúñ]/g) || []).length >= 2;
    const twoNumbers = (p.match(/[0-9]/g) || []).length >= 2;
    const twoSpecial = (p.match(/[^A-Za-z0-9ÁÉÍÓÚáéíóúñÑ]/g) || []).length >= 2;

    const haystack = p.toLowerCase();
    const deny = [];

    const pushParts = (s) => {
        if (!s) return;
        String(s)
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean)
            .forEach((part) => {
                if (part.length >= 3) deny.push(part);
            });
    };

    pushParts(userInfo?.name);
    pushParts(userInfo?.last_name);
    pushParts(userInfo?.second_last_name);
    pushParts(userInfo?.username);

    const noPersonal =
        deny.length === 0 ? true : !deny.some((part) => haystack.includes(part));

    const rules = {
        minLength,
        twoUpper,
        twoLower,
        twoNumbers,
        twoSpecial,
        noPersonal,
    };

    const isValid = Object.values(rules).every(Boolean);
    return { rules, isValid };
};

const UsersPasswordModal = {
    updateEndpoint: "/users/update",

    modalSize: "modal-lg",

    hideSaveIf: (data) => {
        const pwd = data?.password || "";
        const conf = data?.password_confirmation || "";
        const { isValid } = evaluatePasswordRules(
            pwd,
            data?.__userInfo || {}
        );

        if (!pwd || !conf) return true;
        if (!isValid) return true;
        if (pwd !== conf) return true;

        return false;
    },

    fields: [
        {
            label: t("new-password") || "Nueva Contraseña",
            name: "password",
            id: "us_new_password",
            type: "password",
            placeholder: t("new-password-placeholder") || "Ingrese la nueva contraseña",
            required: true,
            validationType: "strongPassword",
            colSize: 12,
            render: ({ value, onChange, data }) => {
                const { rules, isValid } = evaluatePasswordRules(
                    value,
                    data?.__userInfo || {}
                );

                const state =
                    value && value.length > 0
                        ? isValid
                            ? "is-valid"
                            : "is-invalid"
                        : "";

                return (
                    <>
                        <InputField
                            type="password"
                            name="password"
                            id="us_new_password"
                            label={t("new-password") || "Nueva Contraseña"}
                            value={value ?? ""}
                            onChange={(e) => onChange(e.target.value)}
                            placeholder={
                                t("new-password-placeholder") ||
                                "Ingrese la nueva contraseña"
                            }
                            validationState={state}
                        />

                        <PasswordRulesLegend rules={rules} />
                    </>
                );
            },
        },

        {
            label: t("confirm-password") || "Confirmar Contraseña",
            name: "password_confirmation",
            id: "us_password_confirmation",
            type: "password",
            placeholder:
                t("confirm-password-placeholder") ||
                "Confirme la nueva contraseña",
            required: true,
            validationType: "matchField",
            matchField: "password",

            colSize: 12,

            render: ({ value, onChange, data }) => {
                const pwd = data?.password ?? "";
                const confirm = value ?? "";

                const touched = confirm.length > 0;
                const match = confirm === pwd && confirm !== "";

                let state = "";
                if (touched) {
                    state = match ? "is-valid" : "is-invalid";
                } else if (pwd) {
                    state = "is-invalid";
                }

                return (
                    <>
                        <InputField
                            type="password"
                            name="password_confirmation"
                            id="us_password_confirmation"
                            label={t("confirm-password") || "Confirmar Contraseña"}
                            value={confirm}
                            onChange={(e) => onChange(e.target.value)}
                            placeholder={
                                t("confirm-password-placeholder") ||
                                "Confirme la nueva contraseña"
                            }
                            validationState={state}
                        />

                        {touched && !match && (
                            <div className="text-danger small mt-1">
                                Las contraseñas no coinciden
                            </div>
                        )}
                    </>
                );
            },
        },
    ],
};

export default UsersPasswordModal;
