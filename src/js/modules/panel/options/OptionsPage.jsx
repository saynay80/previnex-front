import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import PanelRoutesCards from "./PanelRoutesCards";

const OptionsPage = ({ organization, businessUnit, branch, activeMenu, onActiveMenuChange }) => {
  const auth = useAuth?.();
  const user = auth?.user ?? null;

  return (
    <PanelRoutesCards
      organization={organization}
      businessUnit={businessUnit}
      branch={branch}
      user={user}
      activeMenu={activeMenu}
      onActiveMenuChange={onActiveMenuChange}
    />
  );
};

export default OptionsPage;
