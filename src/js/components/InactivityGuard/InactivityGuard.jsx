
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import apiService from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";
import Modal from "@/components/shared/Modal";

const EXCLUDED_PATHS = ["/login"];
const IDLE_MINUTES = 60;
const COUNTDOWN_SECONDS = 60;

export default function InactivityGuard() {
    const { pathname } = useLocation();
    const isExcluded = EXCLUDED_PATHS.some(p => pathname.startsWith(p));
    const navigate = useNavigate();

    let auth;
    try { auth = useAuth(); } catch { auth = null; }

    const isAuthenticated = auth?.isAuthenticated ?? !!localStorage.getItem("token");
    const logoutCtx = auth?.logout;

    const [showWarning, setShowWarning] = useState(false);
    const [count, setCount] = useState(COUNTDOWN_SECONDS);

    const idleTimerRef = useRef(null);
    const countdownTimerRef = useRef(null);

    const clearIdleTimer = () => {
        if (idleTimerRef.current) { clearTimeout(idleTimerRef.current); idleTimerRef.current = null; }
    };
    const clearCountdown = () => {
        if (countdownTimerRef.current) { clearInterval(countdownTimerRef.current); countdownTimerRef.current = null; }
    };

    const resetIdleTimer = () => {
        clearIdleTimer();
        idleTimerRef.current = setTimeout(() => {
            setShowWarning(true);
            setCount(COUNTDOWN_SECONDS);
            clearCountdown();
            countdownTimerRef.current = setInterval(() => {
                setCount(prev => (prev <= 1 ? 0 : prev - 1));
            }, 1000);
        }, IDLE_MINUTES * 60 * 1000);
    };

    const handleActivity = () => {
        if (!isAuthenticated || isExcluded) return;
        if (showWarning) {
            setShowWarning(false);
            clearCountdown();
        }
        resetIdleTimer();
    };

    useEffect(() => {
        if (!isAuthenticated || isExcluded) return;

        resetIdleTimer();

        const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
        events.forEach(ev => window.addEventListener(ev, handleActivity, { passive: true }));

        const onVisibility = () => { if (document.visibilityState === "visible") handleActivity(); };
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
            clearIdleTimer();
            clearCountdown();
            events.forEach(ev => window.removeEventListener(ev, handleActivity));
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, [isAuthenticated, isExcluded]);

    const forceLogout = async () => {
        try {
            if (typeof logoutCtx === "function") {
                await logoutCtx("inactivity");
            } else {
                await apiService.post(`/logout`, { reason: "inactivity" });
                localStorage.removeItem("token");
                localStorage.removeItem("user");
            }
        } catch {
            try { await apiService.__markSession("inactivity"); } catch {}
        } finally {
            setShowWarning(false);
            clearCountdown();
            navigate("/login", { replace: true });
        }
    };

    useEffect(() => {
        if (!showWarning) return;
        if (count === 0) {
            forceLogout();
        }
    }, [count, showWarning]);

    const stayLoggedIn = () => {
        setShowWarning(false);
        clearCountdown();
        resetIdleTimer();
    };

    if (!showWarning) return null;

    return (
        <Modal
            title="Sesión inactiva"
            size="modal-lg"
            hideCloseButton
            hideSaveButton
            closeOnOutsideClick={false}
            onClose={stayLoggedIn}
            customButtons={[
                {
                    label: "Seguir en la sesión",
                    type: "button",
                    className: "btn-primary d-flex align-items-center",
                    icon: <i className="bi bi-check2" />,
                    onClick: stayLoggedIn,
                },
            ]}
        >
            <div className="text-center py-2">
                <p  style={{ fontSize: 18 }} className="mb-1">No detectamos actividad.</p>
                <p style={{ fontSize: 18 }}>
                    Tu sesión se cerrará en <b>{count}s</b>.
                </p>
            </div>
        </Modal>
    );
}
