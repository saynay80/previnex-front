import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;
const POLL_MS = 10000;
const EXCLUDED_PATHS = ["/login"];

export default function SessionRevocationPoller() {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const timerRef = useRef(null);

    useEffect(() => {
        const isExcluded = EXCLUDED_PATHS.some(p => pathname.startsWith(p));
        const token = localStorage.getItem("token");
        if (!token || isExcluded) return;

        const tick = async () => {
            try {
                if (document.visibilityState !== "visible") return;
                if (typeof navigator !== "undefined" && !navigator.onLine) return;

                const res = await fetch(`${API_URL}/session-status`, {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Accept": "application/json",
                    },
                });
                if (!res.ok && res.status === 401) {
                    forceLocalLogout("revoked");
                    return;
                }

                const data = await res.json().catch(() => ({}));
                const active = data?.active;
                if (active === false) {
                    forceLocalLogout(data?.reason || "revoked");
                }
            } catch {

            }
        };

        tick();
        timerRef.current = setInterval(tick, POLL_MS);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            timerRef.current = null;
        };
    }, [pathname]);

    const forceLocalLogout = (reason) => {
        try {
            localStorage.setItem("forceLogoutReason", reason);
        } catch {}
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.dispatchEvent(new CustomEvent("auth:logout", { detail: { reason } }));

        navigate("/login", { replace: true });
    };

    return null;
}
