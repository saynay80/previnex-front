// src/js/modules/user_session/UserSessionPage.jsx
import React, { useEffect, useState, useRef } from "react";
import DynamicCrudPage from "@/modules/crud/DynamicCrudPage";
import UserSessionColumns from "./UserSessionColumns";
import Section from "@/components/security/Section";
import Modal from "@/components/shared/Modal";
import UserSessionHistory from "./UserSessionHistory";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import apiService from "@/services/apiService";

const POLL_MS = 10000;

const languageId = await useModuleTranslations();
const titles = await loadModuleJson("user_session", languageId);
const t = (key) => titles[key] || key;

const UserSessionPage = () => {
    const tableEndpoint = "/user_session";
    const [showHistory, setShowHistory] = useState(false);
    const [historyUserId, setHistoryUserId] = useState(null);
    useEffect(() => {
        const handler = (e) => {
            setHistoryUserId(e.detail?.userId || null);
            setShowHistory(true);
        };
        window.addEventListener("openUserSessionHistory", handler);
        return () => window.removeEventListener("openUserSessionHistory", handler);
    }, []);
    const [refreshKey, setRefreshKey] = useState(0);
    const timerRef = useRef(null);

    useEffect(() => {
        setRefreshKey((k) => k + 1);
        timerRef.current = setInterval(() => {
            const visible = document.visibilityState === "visible";
            const online = typeof navigator !== "undefined" ? navigator.onLine : true;
            if (visible && online) setRefreshKey((k) => k + 1);
        }, POLL_MS);
        const onVisible = () => {
            if (document.visibilityState === "visible") setRefreshKey((k) => k + 1);
        };
        const onFocus = () => setRefreshKey((k) => k + 1);
        document.addEventListener("visibilitychange", onVisible);
        window.addEventListener("focus", onFocus);

        return () => {
            clearInterval(timerRef.current);
            document.removeEventListener("visibilitychange", onVisible);
            window.removeEventListener("focus", onFocus);
        };
    }, []);

    useEffect(() => {
        const ref = () => setRefreshKey((k) => k + 1);
        window.addEventListener("refreshUserSessionsTable", ref);
        return () => window.removeEventListener("refreshUserSessionsTable", ref);
    }, []);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                await apiService.post(tableEndpoint, { per_page: 1, page: 1 });
            } catch {
            }
            if (alive) {
                window.dispatchEvent(new CustomEvent("usersessions:refreshed"));
            }
        })();
        return () => { alive = false; };
    }, [refreshKey]);

    return (
        <Section sectionName="user_session_main">
            {({ sectionName, permissions }) => (
                <>
                    <DynamicCrudPage
                        title={t("title")}
                        endpoint={tableEndpoint}
                        columns={UserSessionColumns}
                        sectionName={sectionName}
                        permissions={permissions}
                        refresh={refreshKey}
                        firstLoadSpinnerOnly
                    />

                    {showHistory && (
                        <Modal
                            title={t("history_title")}
                            size="modal-xl"
                            onClose={() => setShowHistory(false)}
                            hideSaveButton
                        >
                            <UserSessionHistory userId={historyUserId} />
                        </Modal>
                    )}
                </>
            )}
        </Section>
    );
};

export default UserSessionPage;
