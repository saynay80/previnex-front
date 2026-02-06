import React from "react";

const Loading = ({ label = "Cargando..." }) => {
    return (
        <div className="loading-overlay" role="status" aria-live="polite" aria-busy="true">
            <div className="spinner-border loading-spinner" />
            <span className="visually-hidden">{label}</span>
        </div>
    );
};

export default Loading;