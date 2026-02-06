import React from "react";
import QRCode from "react-qr-code";

const QRCodeInline = ({
  data = "",
  rowData = null,
  size = 180,
  level = "H",
  className = "",
  style = {},
}) => {
  const safeData =
    data || (rowData?.id ? `ID: ${rowData.id}` : "default-data");

  return (
    <div
      className={`d-flex justify-content-center align-items-center ${className}`}
      style={style}
    >
      <QRCode value={safeData} size={size} level={level} />
    </div>
  );
};

export default QRCodeInline;
