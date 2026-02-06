import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import OptionMenu from "@/components/sidebar/OptionMenu";
import { ModuleTitleProvider } from "@/contexts/ModuleTitleContext";
import { useNotification } from "@/contexts/NotificationContext";
import { useModal } from "@/contexts/ModalContext";
import { useLoading } from "@/contexts/LoadingContext";
import ContentLoader from "@/components/loaders/ContentLoader";
import ModuleBreadcrumb from "@/components/shared/ModuleBreadcrumb";

function toggleFullScreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
}

const MainLayout = ({ children, hideBreadcrumb = false }) => {
  const location = useLocation();
  const { loading, setLoading } = useLoading();
  const { notifications } = useNotification();
  const { isOpen, closeModal, ModalComponent } = useModal();
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => setNotificationCount(notifications.length), [notifications]);

  useEffect(() => {
    setLoading(true);

    console.log = function() {};
    console.warn = function() {};
    console.error = function() {};
    console.info = function() {};
    console.debug = function() {};
    alert = function() {};

    const timeout = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(timeout);
  }, [location.pathname, setLoading]);

  const actions = [
    // { icon: "bi bi-bell", label: "Notifications", badge: notificationCount },
    { icon: "bi bi-fullscreen", label: "Pantalla completa", onClick: toggleFullScreen },
    { icon: "bi bi-gear", label: "Settings" },
  ];

  const handleTopbarToggleSidebar = () => {};

  return (
    <ModuleTitleProvider>
      <div className="d-flex" style={{ height: "calc(100vh - 30px)", overflow: "hidden" }}>
        <div
          className="main-content-wrapper"
          style={{
            flex: 1,
            marginLeft: 0,
            transition: "margin-left 0.3s ease",
            minWidth: 0,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <OptionMenu actions={actions} modalityMenu="topbar" onToggleSidebar={handleTopbarToggleSidebar} />

          <div
            className="content"
            style={{
              width: "100%",
              maxWidth: "100%",
              margin: "0 auto",
              position: "relative",
              minHeight: 0,
              flex: 1,
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {!hideBreadcrumb && (
              <div style={{ position: "sticky", top: 0, zIndex: 20, paddingTop: 14, paddingBottom: 10 }}>
                <ModuleBreadcrumb />
              </div>
            )}

            <div className="app-scroll-area" style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
              {loading && <ContentLoader />}
              {!loading && children}
              {isOpen && ModalComponent && <ModalComponent onClose={closeModal} />}
            </div>
          </div>
        </div>
      </div>
    </ModuleTitleProvider>
  );
};

export default MainLayout;
