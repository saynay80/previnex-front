import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import '@/../assets/css/components/notify.css';

const defaultFavicon = "../../../assets/img/nexnexb.svg";

const NotificationSystem = ({ notifications = [], onNotificationCountChange }) => {
  const [texts, setTexts] = useState({});

  useEffect(() => {
    (async () => {
      const languageId = await useModuleTranslations();
      const notificationText = await loadModuleJson("notifications", languageId);
      setTexts(notificationText.notifications || {});
    })();
  }, []);

  useEffect(() => {
    const unreadCount = notifications.length;
    if (unreadCount > 0 && texts["new-notification"]) {
      const latestNotification = notifications[notifications.length - 1];
      showPopupNotification(latestNotification);
    }
    updateTabTitle(unreadCount);
    updateFavicon(unreadCount);
    onNotificationCountChange(unreadCount);
  }, [notifications, texts]);

  const showPopupNotification = (notification) => {
    Swal.fire({
      title: notification.title || texts["new-notification"],
      text: notification.message,
      icon: notification.type || "info",
      timer: 1000,
      toast: true,
      position: "top-end",
      showConfirmButton: false,
    });
  };

  const updateTabTitle = (count) => {
    document.title = count > 0 ? `Tickets (${count})` : "Tickets";
  };

  const updateFavicon = (count) => {
    const canvas = document.createElement("canvas");
    const size = 64;
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.src = defaultFavicon;
    img.onload = () => {
      ctx.drawImage(img, 0, 0, size, size);

      if (count > 0) {
        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(size - 16, 16, 14, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = "white";
        ctx.font = "bold 24px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(count > 99 ? "99+" : count, size - 16, 16);
      }

      const favicon = document.querySelector("link[rel='icon']") || document.createElement("link");
      favicon.rel = "icon";
      favicon.href = canvas.toDataURL("image/png");
      document.head.appendChild(favicon);
    };
  };

  return null;
};

export default NotificationSystem;
