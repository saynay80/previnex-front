import React, {
    useRef,
    useState,
    useLayoutEffect,
    useEffect,
} from "react";
import { createPortal } from "react-dom";

import apiService from "@/services/apiService";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import {
    showGlobalLoader,
    hideGlobalLoader,
    waitForEventOnce,
} from "@/utils/globalLoader";
import SweetAlert from "@/components/sweet/SweetAlert.jsx";


const languageId = await useModuleTranslations();
const headers = await loadModuleJson("user_session", languageId, "headers");
const t = (key) => headers[key] || key;


const openHistory = (rec) => {
    const userId = rec?.user_id ?? rec?.user?.id;
    if (!userId) return;
    window.dispatchEvent(
        new CustomEvent("openUserSessionHistory", { detail: { userId } })
    );
};

const onAdminRevoke = async (rec) => {
    try {
        showGlobalLoader();

        const res = await apiService.post(`/user_session/revoke/${rec.id}`, {
            reason: "admin_revoke",
        });

        if (!res?.status) {
            hideGlobalLoader();
            await SweetAlert("error", {
                title: "Error al revocar",
                text: res?.message || "No se pudo revocar la sesión.",
            });
            return;
        }

        hideGlobalLoader();
        await SweetAlert("success", {
            title: "Sesión revocada",
            text: "La sesión fue cerrada correctamente.",
        });

        showGlobalLoader();
        window.dispatchEvent(new CustomEvent("refreshUserSessionsTable"));

        try {
            await waitForEventOnce("usersessions:refreshed", 5000);
        } catch {
            await new Promise((r) => setTimeout(r, 800));
        }
    } catch (e) {
        hideGlobalLoader();
        await SweetAlert("error", {
            title: "Error al revocar",
            text: e?.message || "Ocurrió un problema.",
        });
    } finally {
        hideGlobalLoader();
    }
};

const userCanManage = () => {
    const gu = window.globalUser || {};
    return gu.role_id == 1;
};


const getUserLocale = () =>
    window.globalUser?.language_code ||
    window.globalUser?.language?.code ||
    navigator.language ||
    "es-MX";

const getUserTimeZone = () =>
    window.globalUser?.timezone ||
    Intl.DateTimeFormat().resolvedOptions().timeZone ||
    "America/Mexico_City";

const formatDateForUser = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;

    const tz = getUserTimeZone();
    const locale = getUserLocale();

    const main = new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: tz,
    }).format(d);

    const tzName = new Intl.DateTimeFormat(locale, {
        timeZone: tz,
        timeZoneName: "short",
    })
        .formatToParts(d)
        .find((p) => p.type === "timeZoneName")?.value;

    return tzName ? `${main} ` : main;
};

const ENGINE_WORDS = ["webkit", "applewebkit", "khtml", "gecko", "trident", "blink"];

const detectOS = (txt = "") => {
    const s = txt.toLowerCase();
    if (s.includes("windows")) return { icon: "bi-windows", label: "Windows" };
    if (s.includes("mac os") || s.includes("macos") || s.includes("os x"))
        return { icon: "bi-apple", label: "macOS" };
    if (s.includes("android")) return { icon: "bi-android2", label: "Android" };
    if (s.includes("iphone") || s.includes("ipad") || s.includes("ios"))
        return { icon: "bi-phone", label: "iOS" };
    if (s.includes("linux") || s.includes("ubuntu"))
        return { icon: "bi-terminal", label: "Linux" };
    return { icon: "bi-pc-display", label: "Desktop" };
};

const detectBrowser = (txt = "") => {
    const s = txt.toLowerCase();
    if (s.includes("opr") || s.includes("opera"))
        return { icon: "bi-globe2", label: "Opera" };
    if (s.includes("edg") || s.includes("edge"))
        return { icon: "bi-globe2", label: "Edge" };
    if (s.includes("chrome"))
        return { icon: "bi-globe2", label: "Chrome" };
    if (s.includes("firefox"))
        return { icon: "bi-globe2", label: "Firefox" };
    if (s.includes("safari") && !s.includes("chrome"))
        return { icon: "bi-globe2", label: "Safari" };
    return { icon: "bi-globe2", label: "Navegador" };
};

const norm = (s) => s.replace(/\s+/g, " ").trim();
const isEngine = (s) => ENGINE_WORDS.some((w) => s.toLowerCase().includes(w));

const stripBrowserVersion = (s) => {
    if (/^opr\b/i.test(s)) return "Opera";
    if (/^edg/i.test(s)) return "Edge";
    const m = s.match(/^(Opera|Edge|Chrome|Firefox|Safari)\b/i);
    return m ? m[1] : s;
};

const prettyDevice = (deviceName = "", userAgent = "") => {
    const raw = `${deviceName}`.split("•").map(norm).filter(Boolean);
    const tokens = raw.filter((tok) => !isEngine(tok));

    const os = tokens.find((t) =>
        /windows|mac\s?os|linux|android|ios|iphone|ipad/i.test(t)
    );

    let browser = tokens.find((t) =>
        /opera|opr|edge|edg|chrome|firefox|safari/i.test(t)
    );
    if (browser) browser = stripBrowserVersion(browser);

    const osInfo = detectOS(`${deviceName} ${userAgent}`);
    const brInfo = detectBrowser(`${deviceName} ${userAgent}`);
    const osLabel = os || osInfo.label;
    const brLabel = browser || brInfo.label;

    return [osLabel, brLabel].filter(Boolean).join(" • ");
};

const DeviceCell = ({ value, row }) => {
    const rec = row?.original || row || {};
    const device = value || rec.device_name || "";
    const ua = rec.user_agent || "";

    const osInfo = detectOS(`${device} ${ua}`);
    const brInfo = detectBrowser(`${device} ${ua}`);
    const label = prettyDevice(device, ua);

    return (
        <div className="d-flex align-items-center gap-2" title={device}>
            <i className={`bi ${osInfo.icon} text-secondary`} style={{ fontSize: 16 }} />
            <i className={`bi ${brInfo.icon} text-secondary`} style={{ fontSize: 16 }} />
            <span className="ms-1">{label || "-"}</span>
        </div>
    );
};
const onDeleteSession = async (rec) => {
    try {
        showGlobalLoader();

        const userInactive = Number(rec.user_status_id) === 2;
        const reason = userInactive ? "admin_reactivate" : "admin_delete";

        const res = await apiService.put(`/user_session/delete/${rec.id}`, { reason });

        if (!res?.status) {
            hideGlobalLoader();
            await SweetAlert("error", {
                title: userInactive ? "Error al reactivar" : "Error al eliminar",
                text: res?.message || "No se pudo procesar.",
            });
            return;
        }

        hideGlobalLoader();
        await SweetAlert("success", {
            title: userInactive ? "Usuario reactivado" : "Sesión eliminada",
            text: userInactive
                ? "El usuario fue reactivado."
                : "El usuario fue desactivado y la sesión revocada.",
        });

        showGlobalLoader();
        window.dispatchEvent(new CustomEvent("refreshUserSessionsTable"));

        try {
            await waitForEventOnce("usersessions:refreshed", 5000);
        } catch {
            await new Promise((r) => setTimeout(r, 800));
        }

    } catch (e) {
        hideGlobalLoader();
        await SweetAlert("error", {
            title: "Error",
            text: e?.message || "Ocurrió un problema.",
        });
    } finally {
        hideGlobalLoader();
    }
};

const PortalDropdown = ({ label, children, align = "end" }) => {
    const btnRef = useRef(null);
    const menuRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
    const [zIndex, setZIndex] = useState(20000);

    const hasOpenModal = () =>
        !!document.querySelector(".modal.show, .modal-backdrop.show");

    const computeZIndex = () => (hasOpenModal() ? 1040 : 20000);

    const updatePos = () => {
        const r = btnRef.current?.getBoundingClientRect();
        if (!r) return;

        const scrollY = window.scrollY || document.documentElement.scrollTop;
        const scrollX = window.scrollX || document.documentElement.scrollLeft;

        const left = align === "end" ? r.right + scrollX : r.left + scrollX;

        setPos({
            top: r.bottom + scrollY + 4,
            left,
            width: r.width,
        });
    };

    useLayoutEffect(() => {
        if (!open) return;
        updatePos();
        setZIndex(computeZIndex());

        const onScroll = () => updatePos();
        const onResize = () => updatePos();

        window.addEventListener("scroll", onScroll, true);
        window.addEventListener("resize", onResize);

        return () => {
            window.removeEventListener("scroll", onScroll, true);
            window.removeEventListener("resize", onResize);
        };
    }, [open, align]);

    useEffect(() => {
        if (!open) return;

        const closeOnModal = () => setOpen(false);


        document.addEventListener("show.bs.modal", closeOnModal, true);
        document.addEventListener("shown.bs.modal", closeOnModal, true);

        return () => {
            document.removeEventListener("show.bs.modal", closeOnModal, true);
            document.removeEventListener("shown.bs.modal", closeOnModal, true);
        };
    }, [open]);

    useEffect(() => {
        const observer = new MutationObserver(() => {
            setZIndex(computeZIndex());
        });

        observer.observe(document.body, {
            subtree: true,
            attributes: true,
            attributeFilter: ["class"],
            childList: true,
        });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!open) return;

        const onDocClick = (e) => {
            if (btnRef.current?.contains(e.target)) return;
            if (menuRef.current?.contains(e.target)) return;
            setOpen(false);
        };

        document.addEventListener("mousedown", onDocClick);
        return () => document.removeEventListener("mousedown", onDocClick);
    }, [open]);

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                className="btn btn-outline-secondary dropdown-toggle"
                onClick={(e) => {
                    e.stopPropagation();
                    if (hasOpenModal()) return;
                    setOpen((o) => !o);
                }}
                aria-expanded={open}
            >
                {label}
            </button>

            {open &&
                createPortal(
                    <ul
                        ref={menuRef}
                        className={`dropdown-menu dropdown-menu-${align} show`}
                        style={{
                            position: "absolute",
                            top: pos.top,
                            left: pos.left,
                            minWidth: pos.width,
                            transform:
                                align === "end" ? "translateX(-100%)" : undefined,
                            zIndex,
                        }}
                    >
                        {children}
                    </ul>,
                    document.body
                )}
        </>
    );
};
const UserStatusBadge = ({ value, row }) => {
    const rec = row?.original || row || {};
    const id = Number(value ?? rec.user_status_id);

    const isActive = id === 1;

    const badgeClass = isActive ? "btn-success" : "btn-danger";
    const iconClass = isActive
        ? "bi-patch-check-fill"
        : "bi-patch-minus-fill";

    return (
        <span
            className={`badge p-2 br-10 ${badgeClass} upper`}
            title={`user_status_id: ${id}`}
        >
            <i className={`bi ${iconClass} me-1`}></i>
            {isActive ? "Usuario activo" : "Usuario inactivo"}
        </span>
    );
};

const UserSessionColumns = [
    { Header: t("id"), accessor: "id" },
    { Header: t("user"), accessor: "user.username" },
    { Header: t("email"), accessor: "user.email" },
    {
        Header: t("device_name"),
        accessor: "device_name",
        Cell: ({ row, value }) => <DeviceCell row={row} value={value} />,
    },
    {
        Header: t("login_at"),
        accessor: "login_at",
        Cell: ({ value }) => (
            <span title={value}>{formatDateForUser(value)}</span>
        ),
    },
    {
        Header: t("last_seen_at"),
        accessor: "last_seen_at",
        Cell: ({ value }) => (
            <span title={value}>{formatDateForUser(value)}</span>
        ),
    },
    {
        Header: t("expires_at"),
        accessor: "expires_at",
        Cell: ({ value }) => (
            <span title={value}>{formatDateForUser(value)}</span>
        ),
    },
    { Header: "Estado Sesion", accessor: "status", actionType: "statusBadge" },
    {
        Header: "Estado usuario",
        accessor: "user_status_id",
        disableSortBy: false,
        Cell: ({ value, row }) => <UserStatusBadge value={value} row={row} />,
    },
    {
        Header: t("actions"),
        accessor: "options",
        disableSortBy: true,
        Cell: ({ row }) => {
            const rec = row?.original || row || {};
            const canRevoke = userCanManage() && Number(rec.status_id) === 1;

            return (
                <PortalDropdown label={t("actions") || "Acciones"}>
                    <li>
                        <button
                            className="dropdown-item"
                            onClick={() => openHistory(rec)}
                        >
                            <i className="bi bi-clock-history me-2" />{" "}
                            {t("history") || "Historial"}
                        </button>
                    </li>

                    {canRevoke && (
                        <li>
                            <button
                                type="button"
                                className="dropdown-item"
                                onClick={() => onAdminRevoke(rec)}
                            >
                                <i className="bi bi-x-circle me-2" />
                                {t("revoke_session")}
                            </button>
                        </li>
                    )}
                    <li>
                        {Number(rec.user_status_id) === 2 ? (
                            <button
                                className="dropdown-item"
                                type="button"
                                onClick={() => onDeleteSession(rec)}
                            >
                                <i className="bi bi-arrow-counterclockwise me-2"></i>
                                {"Reactivar"}
                            </button>
                        ) : (
                            <button
                                className="dropdown-item text-danger"
                                type="button"
                                onClick={() => onDeleteSession(rec)}
                            >
                                <i className="bi bi-trash2 me-2"></i>
                                {"Eliminar"}
                            </button>
                        )}
                    </li>


                </PortalDropdown>
            );
        },
    },
];

export default UserSessionColumns;
