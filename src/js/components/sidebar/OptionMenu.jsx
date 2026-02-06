import React, { useEffect, useMemo, useState } from "react";
import apiService from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import { useRoutesMenu } from "@/components/sidebar/MenuRoutes";
import TopBar from "@/components/sidebar/TopBar";
import Sidebar from "@/components/sidebar/Sidebar";

const OptionMenu = ({
  actions = [],
  modalityMenu = "sidebar",
  onToggleSidebar,
  onTriggerAction,
  onWidthChange = () => {},
  isMobileOrTablet,
  isOpenOnMobile,
  onCloseMobile,
  isToggledExternally,
}) => {
  const { user } = useAuth();
  const [allowedRoutes, setAllowedRoutes] = useState([]);
  const [loadingPerms, setLoadingPerms] = useState(false);

  useEffect(() => {
    const fetchPermissions = async () => {
      if (!user?.role_id) return;

      setLoadingPerms(true);
      try {
        const resp = await apiService.post("/user-permissions", { role_id: user.role_id });

        const payload = resp?.data ?? resp;

        const rawRoutes =
          payload?.data?.routes ??
          payload?.data?.data?.routes ??
          payload?.routes ??
          payload?.data?.routes ??
          [];

        const names = (Array.isArray(rawRoutes) ? rawRoutes : [])
          .map((r) => (typeof r === "string" ? r : r?.name))
          .filter(Boolean);

        setAllowedRoutes(names);
      } catch {
        setAllowedRoutes([]);
      } finally {
        setLoadingPerms(false);
      }
    };

    fetchPermissions();
  }, [user?.role_id]);

  const { menuItems } = useRoutesMenu({ allowedRoutes });

  return useMemo(() => {
    return (
      <>
      <div className="brb-15 blr-15">
        <TopBar
          actions={actions}
          onToggleSidebar={onToggleSidebar}
          modalityMenu={modalityMenu}
          menuItems={menuItems}
          loadingMenu={loadingPerms}
          onTriggerAction={onTriggerAction}
        />
        </div>

        {modalityMenu === "sidebar" && (
          <Sidebar
            items={menuItems}
            onTriggerAction={onTriggerAction}
            onWidthChange={onWidthChange}
            isMobileOrTablet={isMobileOrTablet}
            isOpenOnMobile={isOpenOnMobile}
            onCloseMobile={onCloseMobile}
            isToggledExternally={isToggledExternally}
          />
        )}
      </>
    );
  }, [
    actions,
    isMobileOrTablet,
    isOpenOnMobile,
    isToggledExternally,
    loadingPerms,
    menuItems,
    modalityMenu,
    onCloseMobile,
    onToggleSidebar,
    onTriggerAction,
    onWidthChange,
  ]);
};

export default OptionMenu;
