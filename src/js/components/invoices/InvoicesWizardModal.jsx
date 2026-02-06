import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Modal from "@/components/shared/Modal";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import useValidation from "@/hooks/global/useValidation";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

const initialHeader = {
    provider_id: "",
    provider_name: "",
    origin_country_id: "",
    origin_country_name: "",
    provider_address: "",
    invoice_number: "",
    invoice_date: "",
    tax_id: "",
    incoterms_id: "",
    incoterms_name: "",
    operator_name: "",
    operator_rfc: "",
    operator_fiscal_address: "",
};

const initialLine = {
    desc_es: "",
    desc_en: "",
    qty: "",
    unit_id: "",
    unit_name: "",
    unit_price: "",
    currency_id: "",
    currency_name: "",
    total: "",
    mark: "",
    gross_weight: "",
    net_weight: "",
};

const STEPS = { HEADER: 1, ITEMS: 2 };

const InvoicesWizardModal = ({
                                 isOpen,
                                 onClose,
                                 operationData,
                                 isRectified = false,
                                 saveEndpoint = "/invoices/create",
                                 originModule = "manifest",
                                 mode = "create",
                                 invoiceId = null,
                                 prefillData = null,
                             }) => {
    const [step, setStep] = useState(STEPS.HEADER);
    const [labels, setLabels] = useState({});
    const [header, setHeader] = useState(initialHeader);
    const [line, setLine] = useState(initialLine);
    const [rows, setRows] = useState([]);
    const [editIndex, setEditIndex] = useState(null);

    const [incotermsOptions, setIncotermsOptions] = useState([]);
    const [unitsOptions, setUnitsOptions] = useState([]);

    const operatorLocksRef = useRef({ rfcLocked: false, addrLocked: false });
    const [providerLocks, setProviderLocks] = useState({
        taxLocked: false,
        addrLocked: false,
    });
    useEffect(() => {
        (async () => {
            try {
                const languageId = await useModuleTranslations();
                const lbl = (await loadModuleJson("invoices", languageId, "labels")) || {};
                setLabels(lbl);
            } catch {
                setLabels({});
            }
        })();
    }, []);

    const t = (k, fb) => labels[k] || fb || k;

    useEffect(() => {
        if (!isOpen) return;

        setStep(STEPS.HEADER);
        setRows([]);
        setLine(initialLine);
        setEditIndex(null);
        setProviderLocks({ taxLocked: false, addrLocked: false });

        const trafficTypeId = Number(operationData?.traffic_type_id);
        const isMaritime =
            trafficTypeId === 3 || String(originModule || "").toLowerCase().includes("maritime");

        const normalOpName = operationData?.courier?.name || "";
        const normalOpRfc = "";
        const normalOpAddr = "";

        const ieObj = operationData?.import_export || null;
        const ieName = String(ieObj?.legal_name || ieObj?.name || "");
        const ieRfc = String(ieObj?.code || "");
        const ieAddr = String(ieObj?.address || "");

        const opName = isMaritime ? ieName || normalOpName : normalOpName;
        const opRfc = isMaritime ? ieRfc || normalOpRfc : normalOpRfc;
        const opAddr = isMaritime ? ieAddr || normalOpAddr : normalOpAddr;

        operatorLocksRef.current = {
            rfcLocked: !!String(opRfc || "").trim(),
            addrLocked: !!String(opAddr || "").trim(),
        };

        setHeader({
            ...initialHeader,
            operator_name: opName,
            operator_rfc: opRfc,
            operator_fiscal_address: opAddr,
        });
    }, [isOpen, operationData, isRectified, originModule]);

    useEffect(() => {
        if (!isOpen) return;
        if (mode !== "edit") return;
        if (!prefillData?.invoice) return;

        const inv = prefillData.invoice;
        const its = Array.isArray(prefillData.items) ? prefillData.items : [];

        setHeader((prev) => ({
            ...prev,
            provider_id: String(inv?.provider_id ?? prev.provider_id ?? ""),
            provider_name: String(inv?.provider_name ?? prev.provider_name ?? ""),
            origin_country_id: String(inv?.origin_country_id ?? prev.origin_country_id ?? ""),
            origin_country_name: String(inv?.origin_country_name ?? prev.origin_country_name ?? ""),
            invoice_number: String(inv?.invoice_number ?? prev.invoice_number ?? ""),
            invoice_date: String(inv?.invoice_date ?? prev.invoice_date ?? ""),
            incoterms_id: String(inv?.incoterms_id ?? prev.incoterms_id ?? ""),
            incoterms_name: String(inv?.incoterms_name ?? prev.incoterms_name ?? ""),

            provider_address: String(inv?.provider_address ?? prev.provider_address ?? ""),
            tax_id: String(inv?.tax_id ?? prev.tax_id ?? ""),

            operator_name: String(inv?.operator_name ?? prev.operator_name ?? ""),
            operator_rfc: String(inv?.operator_rfc ?? prev.operator_rfc ?? ""),
            operator_fiscal_address: String(inv?.operator_fiscal_address ?? prev.operator_fiscal_address ?? ""),
        }));

        setRows(
            its.map((it) => ({
                ...initialLine,
                desc_es: String(it?.desc_es ?? ""),
                desc_en: String(it?.desc_en ?? ""),
                qty: Number(it?.qty ?? 0),
                unit_id: String(it?.unit_id ?? ""),
                unit_name: String(it?.unit_name ?? it?.units_name ?? ""),
                unit_price: Number(it?.unit_price ?? 0),
                currency_id: String(it?.currency_id ?? ""),
                currency_name: String(it?.currency_name ?? ""),
                total: Number(it?.total ?? 0),
                mark: String(it?.mark ?? ""),
                gross_weight: Number(it?.gross_weight ?? 0),
                net_weight: Number(it?.net_weight ?? 0),
            }))
        );

        setEditIndex(null);
        setLine(initialLine);
        setStep(STEPS.HEADER);
    }, [isOpen, mode, prefillData]);

    useEffect(() => {
        if (!isOpen) return;

        (async () => {
            try {
                const res = await apiService.get("/incoterm-catalog/active");
                const list = res?.data?.data ?? res?.data ?? res;
                setIncotermsOptions(Array.isArray(list) ? list : []);
            } catch {
                setIncotermsOptions([]);
            }
        })();
    }, [isOpen]);

    const incotermsById = useMemo(() => {
        const m = new Map();
        incotermsOptions.forEach((it) => {
            const id = String(it.id ?? it.value ?? "");
            if (id) m.set(id, it);
        });
        return m;
    }, [incotermsOptions]);

    useEffect(() => {
        if (!isOpen) return;
        if (!header.incoterms_id) return;
        if (header.incoterms_name) return;

        const inc = incotermsById.get(String(header.incoterms_id));
        if (!inc) return;

        setHeader((prev) => ({ ...prev, incoterms_name: inc?.key || "" }));
    }, [header.incoterms_id, header.incoterms_name, incotermsById, isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        (async () => {
            try {
                const res = await apiService.get("/units/active");
                const list = res?.data?.data ?? res?.data ?? res;
                setUnitsOptions(Array.isArray(list) ? list : []);
            } catch {
                setUnitsOptions([]);
            }
        })();
    }, [isOpen]);

    const unitsById = useMemo(() => {
        const m = new Map();
        unitsOptions.forEach((it) => {
            const id = String(it.id ?? it.value ?? "");
            if (id) m.set(id, it);
        });
        return m;
    }, [unitsOptions]);

    const getUnitName = (u) => String(u?.name || u?.unit_name || u?.units_name || "").trim();

    useEffect(() => {
        if (!isOpen) return;
        if (!line.unit_id) return;
        if (line.unit_name) return;

        const u = unitsById.get(String(line.unit_id));
        if (!u) return;

        setLine((prev) => ({ ...prev, unit_name: getUnitName(u) }));
    }, [line.unit_id, line.unit_name, unitsById, isOpen]);

    const operatorRfcRequired = useMemo(() => !operatorLocksRef.current.rfcLocked, [isOpen]);
    const operatorAddrRequired = useMemo(() => !operatorLocksRef.current.addrLocked, [isOpen]);

    const step1ValidationFields = useMemo(
        () => [
            { name: "provider_id", type: "select", validationType: "selectRequired", required: true },
            { name: "origin_country_id", type: "select", validationType: "selectRequired", required: true },
            { name: "invoice_number", type: "text", validationType: "safeText", required: true },
            { name: "invoice_date", type: "date", validationType: "safeText", required: true },
            { name: "incoterms_id", type: "select", validationType: "selectRequired", required: true },
            { name: "operator_rfc", type: "text", validationType: "rfc", required: operatorRfcRequired },
            {
                name: "operator_fiscal_address",
                type: "textarea",
                validationType: "safeText",
                required: operatorAddrRequired,
            },
        ],
        [operatorRfcRequired, operatorAddrRequired]
    );

    const { validationStates, validateField, hasInvalidFields, isFormValid } =
        useValidation(step1ValidationFields, header);

    const validateStep1 = async () => {
        step1ValidationFields.forEach((f) => {
            validateField(f.name, header[f.name], f.validationType, f.required, f.type);
        });

        if (hasInvalidFields() || !isFormValid()) {
            await SweetAlert("warning", {
                title: t("fix_errors", "Corrige los errores"),
                text: t("fix_errors_detail", "Revisa los campos marcados antes de continuar."),
            });
            return false;
        }
        return true;
    };

    const step2ValidationFields = useMemo(
        () => [
            { name: "desc_es", type: "textarea", validationType: "safeText", required: true },
            { name: "desc_en", type: "textarea", validationType: "safeText", required: true },
            { name: "qty", type: "number", validationType: "double", required: true },
            { name: "unit_id", type: "select", validationType: "selectRequired", required: true },
            { name: "unit_price", type: "number", validationType: "double", required: false },
            { name: "currency_id", type: "select", validationType: "selectRequired", required: true },
            { name: "total", type: "number", validationType: "double", required: true },
            { name: "mark", type: "text", validationType: "safeText", required: false },
            { name: "gross_weight", type: "number", validationType: "double", required: true },
            { name: "net_weight", type: "number", validationType: "double", required: true },
        ],
        []
    );

    const { validationStates: lineValidationStates, validateField: validateLineField } =
        useValidation(step2ValidationFields, line);


    const loadProviderDetails = useCallback(
        async (providerId) => {
            if (!providerId) return;

            try {
                const res = await apiService.get(`/providers/${providerId}`);
                const data = res?.data || res;

                const nextAddr = String(data?.address || "").trim();
                const nextTax = String(data?.code || data?.tax_id || "").trim();

                setProviderLocks({
                    addrLocked: !!nextAddr,
                    taxLocked: !!nextTax,
                });

                setHeader((prev) => {
                    const prevCountry = String(prev.origin_country_id || "").trim();
                    const canSetCountry =
                        mode !== "edit" && !prevCountry;

                    return {
                        ...prev,
                        provider_name: data?.name || prev.provider_name,
                        provider_address: nextAddr || prev.provider_address,
                        tax_id: nextTax || prev.tax_id,
                        ...(canSetCountry
                            ? {
                                origin_country_id: data?.country_id || prev.origin_country_id,
                                origin_country_name: data?.country_name || prev.origin_country_name,
                            }
                            : {}),
                    };
                });
            } catch (e) {
                console.warn("[InvoicesWizard] Failed loading provider details:", e);
            }
        },
        [mode]
    );

    useEffect(() => {
        if (!isOpen) return;
        if (!header.provider_id) return;
        loadProviderDetails(header.provider_id);
    }, [isOpen, header.provider_id, loadProviderDetails]);

    const onHeaderChange = (name, rawValue, fieldCfg = null) => {
        const cfg =
            fieldCfg ||
            step1ValidationFields.find((f) => f.name === name) || {
                name,
                type: "text",
                validationType: "safeText",
                required: false,
            };

        const cleaned = validateField(cfg.name, rawValue, cfg.validationType, cfg.required, cfg.type);

        if (name === "provider_id") {
            setHeader((prev) => ({ ...prev, provider_id: cleaned }));
            loadProviderDetails(cleaned);
            return;
        }

        if (name === "incoterms_id") {
            const inc = incotermsById.get(String(cleaned));
            setHeader((prev) => ({
                ...prev,
                incoterms_id: cleaned,
                incoterms_name: inc?.name || inc?.key || "",
            }));
            return;
        }

        if (name === "origin_country_id") {
            setHeader((prev) => ({ ...prev, origin_country_id: cleaned }));
            return;
        }

        setHeader((prev) => ({ ...prev, [name]: cleaned }));
    };

    const onHeaderChangeRaw = (name, rawValue) => {
        const cfg = step1ValidationFields.find((f) => f.name === name);
        if (cfg) validateField(cfg.name, rawValue, cfg.validationType, cfg.required, cfg.type);
        setHeader((prev) => ({ ...prev, [name]: rawValue }));
    };

    const toNum = (v) => {
        const n = Number(String(v ?? "").replace(",", "."));
        return Number.isFinite(n) ? n : NaN;
    };

    const recalcUnitPriceFromTotal = (next) => {
        const q = toNum(next.qty);
        const tVal = toNum(next.total);

        if (q > 0 && Number.isFinite(tVal)) next.unit_price = (tVal / q).toFixed(4);
        else next.unit_price = "";

        return next;
    };

    const onLineChange = (name, value) => {
        const cfg =
            step2ValidationFields.find((f) => f.name === name) || {
                name,
                type: "text",
                validationType: "safeText",
                required: false,
            };

        validateLineField(cfg.name, value, cfg.validationType, cfg.required, cfg.type);

        setLine((prev) => {
            const next = { ...prev, [name]: value };
            if (name === "qty" || name === "total") recalcUnitPriceFromTotal(next);
            return next;
        });
    };

    const onUnitChange = (unitId) => {
        const cfg = step2ValidationFields.find((f) => f.name === "unit_id");
        if (cfg) validateLineField(cfg.name, unitId, cfg.validationType, cfg.required, cfg.type);

        const u = unitsById.get(String(unitId));
        const unitName = getUnitName(u);

        setLine((prev) => {
            const next = { ...prev, unit_id: unitId, unit_name: unitName };
            recalcUnitPriceFromTotal(next);
            return next;
        });
    };

    const addOrUpdateRow = async () => {
        step2ValidationFields.forEach((f) => {
            validateLineField(f.name, line[f.name], f.validationType, f.required, f.type);
        });

        if (
            !line.desc_es?.trim() ||
            !line.desc_en?.trim() ||
            !line.qty ||
            !line.total ||
            !line.unit_id ||
            !line.currency_id ||
            !line.gross_weight ||
            !line.net_weight
        ) {
            await SweetAlert("warning", {
                title: t("fix_errors", "Corrige los errores"),
                text: t("fix_errors_detail", "Revisa los campos marcados antes de continuar."),
            });
            return;
        }

        const temp = recalcUnitPriceFromTotal({ ...line });

        const normalizedRow = {
            ...temp,
            qty: Number(temp.qty || 0),
            unit_price: Number(temp.unit_price || 0),
            total: Number(temp.total || 0),
            gross_weight: Number(temp.gross_weight || 0),
            net_weight: Number(temp.net_weight || 0),
        };

        if (editIndex != null) {
            setRows((prev) => prev.map((r, i) => (i === editIndex ? normalizedRow : r)));
            setEditIndex(null);
            setLine(initialLine);
            return;
        }

        setRows((prev) => [...prev, normalizedRow]);
        setLine(initialLine);
    };

    const startEditRow = (idx) => {
        const r = rows[idx];
        setLine({
            ...initialLine,
            ...r,
            qty: String(r.qty ?? ""),
            unit_price: String(r.unit_price ?? ""),
            total: String(r.total ?? ""),
            gross_weight: String(r.gross_weight ?? ""),
            net_weight: String(r.net_weight ?? ""),
        });
        setEditIndex(idx);
    };

    const cancelEditRow = () => {
        setEditIndex(null);
        setLine(initialLine);
    };

    const removeRow = (idx) => {
        setRows((prev) => prev.filter((_, i) => i !== idx));
        if (editIndex === idx) cancelEditRow();
    };

    const grandTotal = useMemo(
        () => rows.reduce((acc, r) => acc + Number(r.total || 0), 0).toFixed(2),
        [rows]
    );

    const handleNext = async () => {
        const ok = await validateStep1();
        if (!ok) return;
        setStep(STEPS.ITEMS);
    };

    const handleEditHeader = () => setStep(STEPS.HEADER);

    const handleSave = async () => {
        if (!rows.length) {
            await SweetAlert("warning", {
                title: t("missing_lines", "Faltan partidas"),
                text: t("missing_lines_detail", "Agrega al menos una partida antes de guardar."),
            });
            return;
        }

        try {
            const payload = {
                operation_id: operationData?.id,
                is_rectified: isRectified ? 1 : 0,
                origin_module: originModule,

                ...(mode === "edit" ? { invoice_id: invoiceId } : {}),

                header: {
                    provider_id: header.provider_id,
                    origin_country_id: header.origin_country_id,
                    provider_address: header.provider_address,
                    invoice_number: header.invoice_number,
                    invoice_date: header.invoice_date,
                    tax_id: header.tax_id,
                    incoterms_id: header.incoterms_id,
                    operator_name: header.operator_name,
                    operator_rfc: header.operator_rfc,
                    operator_fiscal_address: header.operator_fiscal_address,
                },
                items: rows.map((r) => ({
                    desc_es: r.desc_es,
                    desc_en: r.desc_en,
                    qty: r.qty,
                    unit_id: r.unit_id,
                    unit_price: r.unit_price,
                    currency_id: r.currency_id,
                    total: r.total,
                    mark: r.mark,
                    gross_weight: r.gross_weight,
                    net_weight: r.net_weight,
                })),
            };

            const res = await apiService.post(saveEndpoint, payload);
            const ok = res?.status === true || res?.success === true;

            if (!ok) {
                await SweetAlert("error", {
                    title: t("save_error", "No se pudo guardar"),
                    text: res?.message || t("save_error_detail", "Ocurrió un error al guardar la factura."),
                });
                return;
            }

            await SweetAlert("success", {
                title: mode === "edit" ? t("updated", "Factura actualizada") : t("saved", "Factura guardada"),
                text:
                    mode === "edit"
                        ? t("updated_detail", "La factura se actualizó correctamente.")
                        : t("saved_detail", "La factura se registró correctamente."),
            });

            onClose?.();
        } catch (e) {
            await SweetAlert("error", {
                title: t("save_error", "No se pudo guardar"),
                text:
                    e?.response?.data?.message ||
                    t("save_error_detail", "Ocurrió un error inesperado al guardar la factura."),
            });
        }
    };

    const incotermDisplay = useMemo(() => {
        const inc = incotermsById.get(String(header.incoterms_id || ""));
        const label = inc?.name || inc?.key || header.incoterms_name;
        return label || header.incoterms_id || "-";
    }, [header.incoterms_id, header.incoterms_name, incotermsById]);

    const renderStep1 = () => (
        <div className="row g-3">
            <div className="col-md-4">
                <SelectField
                    name="provider_id"
                    id="invoice_provider_id"
                    label={t("provider", "Proveedor")}
                    endpoint="/providers/active"
                    value={header.provider_id}
                    onChange={(name, val) => onHeaderChange(name, val)}
                    validationState={validationStates.provider_id}
                    icon="bi bi-building"
                />
            </div>

            <div className="col-md-4">
                <SelectField
                    name="origin_country_id"
                    id="invoice_origin_country"
                    label={t("origin_country", "País de origen")}
                    endpoint="/countries/active-records"
                    value={header.origin_country_id}
                    onChange={(name, val, opt) => {
                        onHeaderChange("origin_country_id", val);
                        const countryName = opt?.name || opt?.label || opt?.text || "";
                        setHeader((prev) => ({ ...prev, origin_country_name: countryName }));
                    }}
                    validationState={validationStates.origin_country_id}
                    icon="bi bi-geo"
                />
            </div>

            <div className="col-md-4">
                <InputField
                    type="text"
                    name="provider_address"
                    id="invoice_provider_address"
                    label={t("provider_address", "Domicilio proveedor")}
                    value={header.provider_address}
                    onChange={(e) => onHeaderChangeRaw("provider_address", e.target.value)}
                    icon="bi bi-house"
                    disabled={providerLocks.addrLocked}
                />
            </div>

            <div className="col-md-3">
                <InputField
                    type="text"
                    name="invoice_number"
                    id="invoice_number"
                    label={t("invoice_number", "Número de Factura")}
                    value={header.invoice_number}
                    onChange={(e) => onHeaderChange("invoice_number", e.target.value)}
                    icon="bi bi-receipt"
                    validationState={validationStates.invoice_number}
                />
            </div>

            <div className="col-md-3">
                <InputField
                    type="date"
                    name="invoice_date"
                    id="invoice_date"
                    label={t("invoice_date", "Fecha de Factura")}
                    value={header.invoice_date}
                    onChange={(e) => onHeaderChange("invoice_date", e.target.value)}
                    icon="bi bi-calendar"
                    validationState={validationStates.invoice_date}
                />
            </div>

            <div className="col-md-3">
                <InputField
                    type="text"
                    name="tax_id"
                    id="invoice_tax_id"
                    label={t("tax_id", "TAX-ID")}
                    value={header.tax_id}
                    onChange={(e) => onHeaderChangeRaw("tax_id", e.target.value)}
                    icon="bi bi-card-text"
                    disabled={providerLocks.taxLocked}
                />
            </div>

            <div className="col-md-3">
                <div className="select-container">
                    <label
                        className={`input-top-label ${validationStates.incoterms_id || ""}`}
                        htmlFor="invoice_incoterms"
                    >
                        <span className="input-label-icon">
                            <i className="bi bi-diagram-3" />
                        </span>
                        <span className="input-label-text">
                            {t("incoterms", "Incoterms")}
                        </span>
                    </label>
                    <select
                        id="invoice_incoterms"
                        name="incoterms_id"
                        className={`form-select br-10 p-3 tx-center ${validationStates.incoterms_id}`}
                        value={header.incoterms_id}
                        onChange={(e) => onHeaderChange("incoterms_id", e.target.value)}
                    >
                        <option value="">{t("select_option", "Seleccione una opción")}</option>
                        {incotermsOptions.map((it) => (
                            <option key={it.id} value={it.id}>
                                {it.name || it.key}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="col-md-8">
                <InputField
                    type="text"
                    name="operator_name"
                    id="invoice_operator_name"
                    label={t("operator", "Operador")}
                    value={header.operator_name}
                    disabled
                    icon="bi bi-truck"
                />
            </div>

            <div className="col-md-4">
                <InputField
                    type="text"
                    name="operator_rfc"
                    id="invoice_operator_rfc"
                    label={t("rfc", "RFC")}
                    value={header.operator_rfc}
                    onChange={(e) => onHeaderChangeRaw("operator_rfc", (e.target.value || "").toUpperCase())}
                    icon="bi bi-file-earmark-text"
                    disabled={operatorLocksRef.current.rfcLocked}
                    validationState={validationStates.operator_rfc}
                />
            </div>

            <div className="col-md-12">
                <InputField
                    type="textarea"
                    rows={2}
                    name="operator_fiscal_address"
                    id="invoice_operator_fiscal_address"
                    label={t("operator_fiscal_address", "Domicilio Fiscal Operador")}
                    value={header.operator_fiscal_address}
                    onChange={(e) => onHeaderChangeRaw("operator_fiscal_address", e.target.value)}
                    icon="bi bi-geo-alt"
                    disabled={operatorLocksRef.current.addrLocked}
                    validationState={validationStates.operator_fiscal_address}
                />
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="row g-3">
            <div className="col-12">
                <div className="d-flex flex-wrap gap-3 small text-muted">
                    <div>
                        <span className="fw-semibold">{t("invoice", "N° Factura")}:</span>{" "}
                        <span className="text-dark">{header.invoice_number || "-"}</span>
                    </div>
                    <div>
                        <span className="fw-semibold">{t("date", "Fecha")}:</span>{" "}
                        <span className="text-dark">{header.invoice_date || "-"}</span>
                    </div>
                    <div>
                        <span className="fw-semibold">{t("incoterms", "Incoterms")}:</span>{" "}
                        <span className="text-dark">{incotermDisplay}</span>
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card border-0 shadow-sm br-10">
                    <div className="card-body">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <InputField
                                    type="textarea"
                                    rows={2}
                                    name="desc_es"
                                    id="invoice_desc_es"
                                    label={t("desc_es", "Descripción Cove (Español)")}
                                    value={line.desc_es}
                                    onChange={(e) => onLineChange("desc_es", e.target.value)}
                                    validationState={lineValidationStates.desc_es}
                                />
                            </div>

                            <div className="col-md-6">
                                <InputField
                                    type="textarea"
                                    rows={2}
                                    name="desc_en"
                                    id="invoice_desc_en"
                                    label={t("desc_en", "Cove Description (English)")}
                                    value={line.desc_en}
                                    onChange={(e) => onLineChange("desc_en", e.target.value)}
                                    validationState={lineValidationStates.desc_en}
                                />
                            </div>

                            <div className="col-md-3">
                                <InputField
                                    type="number"
                                    name="qty"
                                    id="invoice_qty"
                                    label={t("qty", "Cantidad")}
                                    value={line.qty}
                                    onChange={(e) => onLineChange("qty", e.target.value)}
                                    validationState={lineValidationStates.qty}
                                />
                            </div>

                            <div className="col-md-3">
                                <SelectField
                                    name="unit_id"
                                    id="invoice_unit"
                                    label={t("unit", "Medida")}
                                    endpoint="/units/active"
                                    value={line.unit_id}
                                    onChange={(name, val) => onUnitChange(val)}
                                    validationState={lineValidationStates.unit_id}
                                />
                            </div>

                            <div className="col-md-3">
                                <InputField
                                    type="number"
                                    name="unit_price"
                                    id="invoice_unit_price"
                                    label={t("unit_price", "Precio Unitario")}
                                    value={line.unit_price}
                                    disabled
                                    allowDecimals={true}
                                    validationState={lineValidationStates.unit_price}
                                />
                            </div>

                            <div className="col-md-3">
                                <SelectField
                                    name="currency_id"
                                    id="invoice_currency"
                                    label={t("currency", "Moneda")}
                                    endpoint="/currencies/active"
                                    value={line.currency_id}
                                    onChange={(name, val, opt) => {
                                        onLineChange("currency_id", val);
                                        const currName =
                                            opt?.name || opt?.label || opt?.text || opt?.currency_name || "";
                                        onLineChange("currency_name", currName);
                                    }}
                                    validationState={lineValidationStates.currency_id}
                                />
                            </div>

                            <div className="col-md-3">
                                <InputField
                                    type="number"
                                    name="total"
                                    id="invoice_total"
                                    label={t("total_line", "Precio Total")}
                                    value={line.total}
                                    onChange={(e) => onLineChange("total", e.target.value)}
                                    allowDecimals={true}
                                    validationState={lineValidationStates.total}
                                />
                            </div>

                            <div className="col-md-3">
                                <InputField
                                    type="text"
                                    name="mark"
                                    id="invoice_mark"
                                    label={t("mark", "Mark")}
                                    value={line.mark}
                                    onChange={(e) => onLineChange("mark", e.target.value)}
                                    validationState={lineValidationStates.mark}
                                />
                            </div>

                            <div className="col-md-3">
                                <InputField
                                    type="number"
                                    name="gross_weight"
                                    id="invoice_gross"
                                    label={t("gross_weight", "Peso Bruto")}
                                    value={line.gross_weight}
                                    onChange={(e) => onLineChange("gross_weight", e.target.value)}
                                    allowDecimals={true}
                                    validationState={lineValidationStates.gross_weight}
                                />
                            </div>

                            <div className="col-md-3">
                                <InputField
                                    type="number"
                                    name="net_weight"
                                    id="invoice_net"
                                    label={t("net_weight", "Peso Neto")}
                                    value={line.net_weight}
                                    onChange={(e) => onLineChange("net_weight", e.target.value)}
                                    allowDecimals={true}
                                    validationState={lineValidationStates.net_weight}
                                />
                            </div>

                            <div className="col-12 d-flex justify-content-center gap-2 mt-2">
                                <button type="button" className="btn btn-dark px-4" onClick={addOrUpdateRow}>
                                    {editIndex != null ? t("update", "Actualizar") : t("add", "Agregar")}
                                </button>

                                {editIndex != null && (
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary px-4"
                                        onClick={cancelEditRow}
                                    >
                                        {t("cancel", "Cancelar")}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-12">
                <div className="card border-0 shadow-sm br-10">
                    <div className="card-header bg-light d-flex justify-content-between align-items-center">
                        <div className="fw-semibold">{t("items", "Partidas")}</div>
                        <div className="small text-muted">
                            {t("total_items", "Total partidas")}: <b>{rows.length}</b> · {t("total", "Total")}:{" "}
                            <b>{grandTotal}</b>
                        </div>
                    </div>

                    <div className="table-responsive" style={{ maxHeight: 320, overflow: "auto" }}>
                        <table className="table table-sm table-hover align-middle mb-0">
                            <thead className="table-light" style={{ position: "sticky", top: 0, zIndex: 1 }}>
                            <tr>
                                <th style={{ width: 40 }}>#</th>
                                <th>{t("desc_es", "Descripción (ES)")}</th>
                                <th className="text-end">{t("qty", "Cantidad")}</th>
                                <th>{t("unit", "Unidad")}</th>
                                <th className="text-end">{t("unit_price", "Unitario")}</th>
                                <th>{t("currency", "Moneda")}</th>
                                <th className="text-end">{t("total_line", "Total")}</th>
                                <th>{t("mark", "Mark")}</th>
                                <th className="text-end">{t("gross_weight", "Bruto")}</th>
                                <th className="text-end">{t("net_weight", "Neto")}</th>
                                <th style={{ width: 120 }} className="text-center">
                                    {t("actions", "Acciones")}
                                </th>
                            </tr>
                            </thead>

                            <tbody>
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan={11} className="text-center text-muted py-4">
                                        {t("no_rows", "Sin partidas")}
                                    </td>
                                </tr>
                            ) : (
                                rows.map((r, idx) => (
                                    <tr key={idx}>
                                        <td>{idx + 1}</td>
                                        <td>
                                            <div className="fw-semibold text-truncate" style={{ maxWidth: 420 }} title={r.desc_es}>
                                                {r.desc_es}
                                            </div>
                                            {r.desc_en ? (
                                                <div
                                                    className="small text-muted text-truncate"
                                                    style={{ maxWidth: 420 }}
                                                    title={r.desc_en}
                                                >
                                                    {r.desc_en}
                                                </div>
                                            ) : null}
                                        </td>
                                        <td className="text-end">{Number(r.qty || 0).toFixed(3)}</td>
                                        <td>{r.unit_name || r.unit_id || "-"}</td>
                                        <td className="text-end">{Number(r.unit_price || 0).toFixed(2)}</td>
                                        <td>{r.currency_name || r.currency_id || "-"}</td>
                                        <td className="text-end fw-semibold">{Number(r.total || 0).toFixed(2)}</td>
                                        <td>{r.mark || "-"}</td>
                                        <td className="text-end">{r.gross_weight || "-"}</td>
                                        <td className="text-end">{r.net_weight || "-"}</td>
                                        <td className="text-center">
                                            <div className="btn-group btn-group-sm" role="group">
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary"
                                                    onClick={() => startEditRow(idx)}
                                                    title={t("edit", "Editar")}
                                                >
                                                    <i className="bi bi-pencil" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-danger"
                                                    onClick={() => removeRow(idx)}
                                                    title={t("remove", "Eliminar")}
                                                >
                                                    <i className="bi bi-trash" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                            </tbody>

                            {rows.length > 0 && (
                                <tfoot className="table-light" style={{ position: "sticky", bottom: 0 }}>
                                <tr>
                                    <td colSpan={6} className="text-end fw-semibold">
                                        {t("total", "Total")}:
                                    </td>
                                    <td className="text-end fw-bold">{grandTotal}</td>
                                    <td colSpan={4} />
                                </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );

    if (!isOpen) return null;

    const stepsLabels = {
        1: t("step1", "Encabezado"),
        2: t("step2", "Partidas"),
    };

    const customButtons = [];

    if (step === STEPS.HEADER) {
        customButtons.push({
            label: t("next", "Siguiente"),
            className: "btn-dark d-flex align-items-center",
            type: "button",
            icon: <i className="bi bi-arrow-right" />,
            onClick: handleNext,
        });
    } else {
        customButtons.push({
            label: t("edit_header", "Editar encabezado"),
            className: "btn-outline-dark d-flex align-items-center",
            type: "button",
            icon: <i className="bi bi-pencil" />,
            onClick: handleEditHeader,
        });

        customButtons.push({
            label: mode === "edit" ? t("update", "Actualizar") : t("save", "Guardar"),
            className: "btn-success d-flex align-items-center",
            type: "button",
            icon: <i className="bi bi-check-circle" />,
            onClick: handleSave,
        });
    }

    return (
        <Modal
            title={mode === "edit" ? t("edit_invoice", "Editar factura") : t("upload_invoices", "Cargar facturas")}
            onClose={onClose}
            size="modal-xl"
            hideSaveButton={true}
            disableFormWrapper={false}
            customButtons={customButtons}
        >
            <div className="mb-4">
                <div className="d-flex justify-content-center flex-wrap gap-2">
                    {[1, 2].map((id) => {
                        const active = id === step;
                        return (
                            <div
                                key={id}
                                className={`px-3 py-2 rounded-pill small ${active ? "bg-dark text-white" : "bg-light text-muted"}`}
                            >
                                <span className="fw-bold me-2">{id}</span>
                                <span>{stepsLabels[id]}</span>
                            </div>
                        );
                    })}
                </div>

                <div className="progress mt-3" style={{ height: 6 }}>
                    <div
                        className="progress-bar"
                        role="progressbar"
                        style={{ width: `${(step / 2) * 100}%` }}
                        aria-valuenow={step}
                        aria-valuemin="0"
                        aria-valuemax={2}
                    />
                </div>
            </div>

            {step === STEPS.HEADER ? renderStep1() : renderStep2()}
        </Modal>
    );
};

export default InvoicesWizardModal;
