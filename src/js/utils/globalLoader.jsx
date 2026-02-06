import React from "react";
import { createRoot } from "react-dom/client";
import ContentLoader from "@/components/loaders/ContentLoader";

let root = null;

export function showGlobalLoader() {
  if (root) return;
  const el = document.createElement("div");
  el.id = "global-loader-root";
  Object.assign(el.style, {
    position: "fixed",
    inset: 0,
    zIndex: 20000,
  });
  document.body.appendChild(el);
  root = createRoot(el);
  root.render(<ContentLoader />);
}

export function hideGlobalLoader() {
  const el = document.getElementById("global-loader-root");
  if (root && el) {
    root.unmount();
    el.remove();
    root = null;
  }
}

export function waitForEventOnce(eventName, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const handler = (e) => {
      window.removeEventListener(eventName, handler);
      resolve(e?.detail);
    };
    window.addEventListener(eventName, handler, { once: true });
    if (timeoutMs) {
      setTimeout(() => {
        window.removeEventListener(eventName, handler);
        reject(new Error("timeout"));
      }, timeoutMs);
    }
  });
}
