import React from "react";

export default function Card({
  children,
  className = "",
  width = 12,
  maxHeight = "90vh",
  scrollY = true,
  style = {},
  title,
  useBackground = false,
}) {
  return (
    <div className="d-flex justify-content-center">
      <div
        className={`card col-${width} br-10 ${className}`}
        style={{
          minHeight: "auto",
          ...style,
        }}
      >
        <div className="p-4" style={{ padding: "0 30px" }}>
          {title && (
            <div className="mb-3">
              <h5 className="mb-1 fw-semibold">{title}</h5>
              <div
                style={{
                  height: "2px",
                  width: "60px",
                  borderRadius: "999px",
                  backgroundColor: "rgba(15,23,42,0.12)",
                }}
              />
            </div>
          )}

          <div
            className={`card-body br-5  ${useBackground ? "bg-light" : ""}`}
            style={{
              maxHeight: scrollY ? maxHeight : "none",
              overflowY: scrollY ? "auto" : "visible",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
