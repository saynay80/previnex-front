import React from "react";

const TableLayout = ({ children }) => {
  return (
    <div style={{ width: "100%", maxHeight: "85vh" }} className="col-12 col-lg-10">
      {children}
    </div>
  );
};

export default TableLayout;
