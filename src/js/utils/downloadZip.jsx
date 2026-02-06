import JSZip from "jszip";
import { saveAs } from "file-saver";
import apiService from "@/services/apiService";
import ReactDOM from "react-dom/client";
import SweetAlertNotification from "@/components/sweet/SweetAlertNotification";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const generateRandomString = (length = 5) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

const getFormattedDate = () => {
  const now = new Date();
  return now.toISOString().split("T")[0];
};

export const downloadTransmissionZip = async (transmissionId) => {
  const languageId = await useModuleTranslations();
  const translations = await loadModuleJson("transmission", languageId);

  const removeAlert = (() => {
    const alertContainer = document.createElement("div");
    document.body.appendChild(alertContainer);
    const root = ReactDOM.createRoot(alertContainer);
    root.render(
      <SweetAlertNotification
        title={translations.messages["please-wait"]}
        message={translations.messages["generating-zip"]}
        type="info"
        position="center"
        timer={1240}
      />
    );
    return () => {
      root.unmount();
      alertContainer.remove();
    };
  })();

  try {
    const { data, status } = await apiService.get(`/transmissions/skus/${transmissionId}`);
    if (!status || !data) return;

    const randomString = generateRandomString();
    const date = getFormattedDate();
    const zipName = `${translations["title"]}-${transmissionId}_${date}_${randomString}`;

    const zip = new JSZip();
    const folder = zip.folder(zipName);

    data.forEach((sku) => {
      folder.folder(sku);
    });

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${zipName}.zip`);
  } catch (error) {
    console.error("ZIP generation failed:", error);
  } finally {
    setTimeout(removeAlert, 800);
  }
};