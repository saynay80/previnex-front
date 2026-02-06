import React from "react";
import { createRoot } from "react-dom/client";
import ContentLoader from "@/components/loaders/ContentLoader";

let container = null;
let root = null;
let refs = 0;

const ensureContainerStyle = (el) => {
    Object.assign(el.style, {
        position: "fixed",
        inset: 0,
        zIndex: 20000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    });
};

const safeUnmount = () => {
    const r = root;
    const c = container;

    root = null;
    container = null;
    setTimeout(() => {
        try {
            r?.unmount();
        } catch {}
        try {
            c?.remove();
        } catch {}
    }, 0);
};

export const showLoader = () => {
    refs += 1;
    if (root) {
        if (container) container.style.display = "flex";
        return;
    }

    container = document.createElement("div");
    container.id = "global-loader-root";
    ensureContainerStyle(container);

    document.body.appendChild(container);

    root = createRoot(container);
    root.render(<ContentLoader />);
};

export const hideLoader = () => {
    if (refs > 0) refs -= 1;
    if (refs > 0) return;
    if (container) container.style.display = "none";
    if (root || container) safeUnmount();
};

export const forceHideLoader = () => {
    refs = 0;
    if (container) container.style.display = "none";
    if (root || container) safeUnmount();
};
