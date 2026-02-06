import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import TitleTooltip from "@/components/titles/TitleTooltip";
import Button from "@/components/shared/Button";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const getModalState = () => {
  if (typeof window === "undefined") return { count: 0 };
  if (!window.__appModalState) window.__appModalState = { count: 0 };
  return window.__appModalState;
};

const Modal = ({
  title,
  children,
  onClose,
  onSave,
  id,
  size = "",
  hideSaveButton = false,
  hideCloseButton = false,
  saveButtonText = null,
  customButtons = [],
  closeOnOutsideClick = false,
  disableFormWrapper = false,
  saveOnEnter = true,
}) => {
  const [texts, setTexts] = useState({});
  const [isBaseModal, setIsBaseModal] = useState(true);
  const modalLevelRef = useRef(0);

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const modalText = await loadModuleJson("modal", languageId);
      setTexts(modalText.modal || {});
    })();
  }, []);

  useEffect(() => {
    const state = getModalState();
    modalLevelRef.current = state.count + 1;
    setIsBaseModal(state.count === 0);
    state.count += 1;

    document.body.classList.add("modal-open");
    if (state.count === 1) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      const st = getModalState();
      st.count = Math.max(0, st.count - 1);
      if (st.count === 0) {
        document.body.classList.remove("modal-open");
        document.body.style.overflow = "";
      }
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSave) onSave(id);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && closeOnOutsideClick) {
      onClose?.();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !saveOnEnter) {
      const tag = e.target?.tagName?.toLowerCase();
      const type = e.target?.type?.toLowerCase();
      if (tag !== "textarea" && type !== "submit") e.preventDefault();
    }
  };

  if (!texts.close || (!saveButtonText && !texts.save)) return null;

  const backdropClass = isBaseModal ? "modal-spectacular-backdrop" : "modal-plain-backdrop";
  const zIndexBase = 1050 + modalLevelRef.current * 10;

  const modalContent = (
    <>
      <div className="mt-3 mb-3">
        <i className="bi bi-x-lg btn btn-end border-none" onClick={onClose}></i>
        <TitleTooltip text={title} type="modal" />
      </div>

      <div className="modal-body bg-light br-5">{children}</div>

      <div className="mt-2 mb-4 d-flex justify-content-end gap-3">
        <div className="d-flex gap-4">
          {!hideCloseButton && (
            <Button
              label={texts.close}
              onClick={onClose}
              className="btn-danger d-flex align-items-center"
              icon={<i className="bi bi-x-circle"></i>}
              type="button"
            />
          )}

          {customButtons.map((btn, index) => (
            <Button
              key={index}
              label={btn.label}
              type={btn.type || "button"}
              className={btn.className}
              icon={btn.icon}
              disabled={btn.disabled}
              onClick={btn.onClick}
            />
          ))}

          {!hideSaveButton && onSave && (
            <Button
              label={saveButtonText || texts.save}
              type="submit"
              className="btn-success d-flex align-items-center"
              icon={<i className="bi bi-save"></i>}
            />
          )}
        </div>
      </div>
    </>
  );

  const node = (
    <>
      <style>{`
        @keyframes modalSpectacularIn {
          0% { opacity: 0; transform: translateY(26px) scale(0.94); filter: blur(6px); }
          60% { opacity: 1; transform: translateY(-3px) scale(1.02); filter: blur(0); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes modalBackdropIn {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .modal-spectacular-enter {
          animation: modalSpectacularIn 0.28s cubic-bezier(.16,1,.3,1) both;
          transform-origin: center;
          will-change: transform, opacity, filter;
        }
        .modal-backdrop-enter {
          animation: modalBackdropIn 0.18s ease-out both;
          will-change: opacity;
        }
      `}</style>

      <div
        className={`modal fade show d-block modal-backdrop-enter ${backdropClass}`}
        tabIndex="-1"
        role="dialog"
        onClick={handleBackdropClick}
        style={{
          zIndex: zIndexBase,
          position: "fixed",
          inset: 0,
          width: "100vw",
          height: "100vh",
        }}
      >
        <div
          className={`modal-dialog modal-dialog-centered ${size} modal-spectacular-enter`}
          role="document"
          style={{ zIndex: zIndexBase + 1 }}
        >
          <div className="modal-content br-25">
            {disableFormWrapper ? (
              modalContent
            ) : (
              <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} style={{ padding: "0 30px" }}>
                {modalContent}
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );

  if (typeof document === "undefined") return node;
  return createPortal(node, document.body);
};

export default Modal;
