import React from "react";
import Barcode from "react-barcode";

const BarcodeInline = ({
  data = "",
  rowData = null,
  width = 2,
  height = 80,
  displayValue = true,
  format = "CODE128",
  className = "",
  style = {},
}) => {
  const safeData =
    data || (rowData?.id ? `ID-${rowData.id}` : "default-bar");

  return (
    <div
      className={`d-flex justify-content-center align-items-center ${className}`}
      style={style}
    >
      <Barcode
        value={safeData}
        width={width}
        height={height}
        displayValue={displayValue}
        format={format}
      />
    </div>
  );
};

export default BarcodeInline;
