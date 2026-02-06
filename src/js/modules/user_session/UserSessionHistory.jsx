import React, { useCallback, useEffect, useMemo, useState } from "react";
import Table from "@/components/table/Table";
import apiService from "@/services/apiService";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const headers = await loadModuleJson("user_session", languageId, "headers");
const reasonsD = await loadModuleJson("user_session", languageId, "reasons").catch(() => ({}));
const t = (k) => headers[k] || k;

const prettify = (s) =>
    String(s || "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

const formatReason = (code) => {
    if (!code) return "—";
    return reasonsD?.[code] || prettify(code);
};
const getUserLocale = () =>
    (window.globalUser?.language_code) ||
    (window.globalUser?.language?.code) ||
    navigator.language || "es-MX";

const getUserTimeZone = () =>
    (window.globalUser?.timezone) ||
    Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Mexico_City";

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
        .find(p => p.type === "timeZoneName")?.value;

    return tzName ? `${main} ` : main;
};
const ENGINE_WORDS = ['webkit', 'applewebkit', 'khtml', 'gecko', 'trident', 'blink'];

// Icono + etiqueta del SO
const detectOS = (txt = "") => {
    const s = txt.toLowerCase();
    if (s.includes("windows")) return { icon: "bi-windows", label: "Windows" };
    if (s.includes("mac os") || s.includes("macos") || s.includes("os x")) return { icon: "bi-apple", label: "macOS" };
    if (s.includes("android")) return { icon: "bi-android2", label: "Android" };
    if (s.includes("iphone") || s.includes("ipad") || s.includes("ios")) return { icon: "bi-phone", label: "iOS" };
    if (s.includes("linux") || s.includes("ubuntu")) return { icon: "bi-terminal", label: "Linux" };
    return { icon: "bi-pc-display", label: "Desktop" };
};

// Icono + etiqueta del navegador
const detectBrowser = (txt = "") => {
    const s = txt.toLowerCase();
    if (s.includes("opr") || s.includes("opera")) return { icon: "bi-globe2", label: "Opera" };
    if (s.includes("edg") || s.includes("edge")) return { icon: "bi-globe2", label: "Edge" };
    if (s.includes("chrome")) return { icon: "bi-globe2", label: "Chrome" };
    if (s.includes("firefox")) return { icon: "bi-globe2", label: "Firefox" };
    if (s.includes("safari") && !s.includes("chrome")) return { icon: "bi-globe2", label: "Safari" };
    return { icon: "bi-globe2", label: "Navegador" };
};

// Normalizadores
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const isEngine = (s) => ENGINE_WORDS.some(w => s.toLowerCase().includes(w));
const stripBrowserVersion = (s) => {
    // Quedarnos solo con el nombre del navegador (Opera, Edge, Chrome, Firefox, Safari)
    if (/^opr\b/i.test(s)) return "Opera";
    if (/^edg/i.test(s)) return "Edge";
    const m = s.match(/^(Opera|Edge|Chrome|Firefox|Safari)\b/i);
    return m ? m[1] : s;
};

// Construye "Windows 10.0 • Opera" a partir de "WebKit • Windows 10.0 • Opera 120.0.0.0"
const prettyDevice = (deviceName = "", userAgent = "") => {
    const raw = `${deviceName}`.split('•').map(norm).filter(Boolean);
    const tokens = raw.filter(tok => !isEngine(tok)); // fuera "WebKit", etc.

    // OS: el que parezca sistema
    const os = tokens.find(t => /windows|mac\s?os|linux|android|ios|iphone|ipad/i.test(t));
    // Navegador: el que parezca browser
    let browser = tokens.find(t => /opera|opr|edge|edg|chrome|firefox|safari/i.test(t));
    if (browser) browser = stripBrowserVersion(browser);

    // Fallbacks por si no vino en device_name
    const osInfo = detectOS(`${deviceName} ${userAgent}`);
    const brInfo = detectBrowser(`${deviceName} ${userAgent}`);
    const osLabel = os || osInfo.label;
    const brLabel = browser || brInfo.label;

    return [osLabel, brLabel].filter(Boolean).join(' • ');
};

// Celda visual con iconos
const DeviceCell = ({ value, row }) => {
    const rec = row || {};
    const device = value || rec.device_name || "";
    const ua = rec.user_agent || "";

    const osInfo = detectOS(`${device} ${ua}`);
    const brInfo = detectBrowser(`${device} ${ua}`);
    const label = prettyDevice(device, ua); // 👉 "Windows 10.0 • Opera"

    return (
        <div className="d-flex align-items-center gap-2" title={device}>
            <i className={`bi ${osInfo.icon} text-secondary`} style={{ fontSize: 16 }} />
            <i className={`bi ${brInfo.icon} text-secondary`} style={{ fontSize: 16 }} />
            <span className="ms-1">{label || "-"}</span>
        </div>
    );
};
const UserSessionHistory = ({ userId, pageSize = 5 }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [perPage, setPerPage] = useState(pageSize);
    const [currentPage, setCurrentPage] = useState(1);
    const [items, setItems] = useState([]);
    const [lastPage, setLastPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState(null);

    const loadList = useCallback(async () => {
        if (!userId) return;
        setLoading(true);
        setErrorMsg(null);
        try {
            const url = `/user_session/history/${userId}`;
            const res = await apiService.post(url, {
                user_id: userId,
                page: currentPage,
                per_page: perPage,
                search: searchQuery,
            });

            if (res?.status === false) {
                setItems([]); setLastPage(1);
                setErrorMsg(res?.message || "No se pudo cargar el historial.");
                return;
            }

            const page = res?.data?.data ? res.data : res;
            setItems(Array.isArray(page?.data) ? page.data : []);
            setLastPage(page?.last_page ?? 1);
        } catch (err) {
            setErrorMsg(err?.message || "No se pudo cargar el historial.");
        } finally {
            setLoading(false);
        }
    }, [userId, currentPage, perPage, searchQuery]);

    useEffect(() => { setCurrentPage(1); }, [userId]);
    useEffect(() => { loadList(); }, [loadList]);
    useEffect(() => { if (currentPage > lastPage) setCurrentPage(lastPage || 1); }, [lastPage, currentPage]);

    const columns = useMemo(() => ([

        { Header: t("device_name"), accessor: "device_name", Cell: ({ value, row }) => <DeviceCell value={value} row={row} /> },
        { Header: t("login_at"), accessor: "login_at", Cell: ({ value }) => <span title={value}>{formatDateForUser(value)}</span>},
        { Header: t("last_seen_at"), accessor: "last_seen_at",
            Cell: ({ value }) => <span title={value}>{formatDateForUser(value)}</span>},
        { Header: t("revoked_at"), accessor: "revoked_at",
            Cell: ({ value }) => <span title={value}>{formatDateForUser(value)}</span>},
        { Header: t("revoke_reason"), accessor: "revoke_reason",
            Cell: ({ value }) => <span>{formatReason(value)}</span>},
        { Header: t("status"), accessor: "status", actionType: "statusBadge" },
    ]), []);

    return (
        <div className="mt-2">
            {errorMsg && <div className="alert alert-danger py-2">{errorMsg}</div>}

            <Table
                id="user-session-history-table"
                columns={columns}
                data={items}
                loading={loading}
                showSearch
                showPagination
                perPage={perPage}
                currentPage={currentPage}
                totalPages={lastPage}
                setCurrentPage={setCurrentPage}
                setPerPage={setPerPage}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                actionButton={null}
            />
        </div>
    );
};

export default UserSessionHistory;
