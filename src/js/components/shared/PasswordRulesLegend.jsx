import React from "react";

const RuleItem = ({ ok, children }) => (
    <li className={`small ${ok ? "text-success" : "text-danger"}`}>
        {ok ? "✓" : "•"} {children}
    </li>
);

const PasswordRulesLegend = ({ rules }) => {
    const safe = rules || {};

    return (
        <ul className="mt-2 mb-0 ps-3">
            <RuleItem ok={!!safe.minLength}>Mínimo 12 caracteres</RuleItem>
            <RuleItem ok={!!safe.twoUpper}>Al menos 2 mayúsculas</RuleItem>
            <RuleItem ok={!!safe.twoLower}>Al menos 2 minúsculas</RuleItem>
            <RuleItem ok={!!safe.twoNumbers}>Al menos 2 números</RuleItem>
            <RuleItem ok={!!safe.twoSpecial}>Al menos 2 caracteres especiales</RuleItem>
            <RuleItem ok={!!safe.noPersonal}>No contener nombre o apellidos</RuleItem>
        </ul>
    );
};

export default PasswordRulesLegend;
