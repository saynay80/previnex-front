import React, { useEffect, useMemo, useRef } from "react";

const TopbarBubble = ({
  open,
  onClose,
  anchorRef,
  children,
  minWidth = 280,
  maxWidth = 520,
  rightOffset = 0,
  topOffset = 14,
  mobileFullscreen = true,
  isMobile = false,
  className = "",
}) => {
  const bubbleRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    const onDown = (e) => {
      const a = anchorRef?.current;
      const b = bubbleRef.current;
      if (!b) return;
      if (b.contains(e.target)) return;
      if (a && a.contains(e.target)) return;
      onClose?.();
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open, onClose, anchorRef]);

  const pos = useMemo(() => {
    if (!open) return null;

    const a = anchorRef?.current;
    const rect = a?.getBoundingClientRect?.();
    const top = (rect?.bottom ?? 0) + topOffset;
    const right = Math.max(12, window.innerWidth - (rect?.right ?? window.innerWidth) + rightOffset);

    return { top, right };
  }, [open, anchorRef, rightOffset, topOffset]);

  if (!open) return null;

  if (mobileFullscreen && isMobile) {
    return (
      <div className="topbar-bubble-overlay" role="dialog" aria-modal="true">
        <div ref={bubbleRef} className={`topbar-bubble topbar-bubble--mobile ${className}`}>
          <div className="topbar-bubble__mobileHead">
            <button type="button" className="topbar-icoBtn" onClick={onClose} aria-label="Cerrar">
              <i className="bi bi-x-lg" />
            </button>
          </div>
          <div className="topbar-bubble__content">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={bubbleRef}
      className={`topbar-bubble ${className}`}
      style={{
        top: pos?.top ?? 60,
        right: pos?.right ?? 12,
        minWidth,
        maxWidth,
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="topbar-bubble__arrow" />
      <div className="topbar-bubble__content">{children}</div>
    </div>
  );
};

export default TopbarBubble;
