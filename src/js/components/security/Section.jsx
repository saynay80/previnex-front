import React from "react";
import { useAuth } from "@/contexts/AuthContext";

const Section = ({ sectionName, children }) => {
  const auth = useAuth() || {};
  const { sectionPermissions = [], loadingPermissions = false } = auth;
  if (loadingPermissions) return null;

  const section = sectionPermissions.find((s) => s.name === sectionName);
  const permissions = section?.permissions ?? { r: false, w: false, u: false, d: false };

  if (!permissions.r) return null;

  return typeof children === "function"
    ? children({ sectionName, permissions })
    : React.cloneElement(children, { sectionName, permissions });
};

export default Section;
