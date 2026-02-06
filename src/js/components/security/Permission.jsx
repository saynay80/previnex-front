import React from "react";

const Permission = ({ permission, permissions, children }) => {
  return permissions[permission] ? <>{children}</> : null;
};

export default Permission;
