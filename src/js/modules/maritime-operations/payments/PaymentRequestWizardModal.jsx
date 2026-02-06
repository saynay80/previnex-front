import React, { useEffect, useState, useMemo } from "react";
import Modal from "@/components/shared/Modal";
import InputField from "@/components/shared/InputField";
import SelectField from "@/components/shared/SelectField";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import useValidation from "@/hooks/global/useValidation";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";

export const PAYMENT_WIZARD_MODES = {
    STANDARD: "standard",
    MARITIME: "maritime",
};

const initialWizardState = {
    client_id: "",
    client_name: "",
    courier_id: "",
    courier_name: "",
    traffic_type_id: "",
    traffic_type_name: "",
    referenciaNexen: "",
    usuario: "",
    guia: "",
    pedimento: "",
    razonSocial: "",
    rfc: "",
    banco: "",
    cuenta: "",
    clabe: "",
    swift: "",
    bancoIntermediario: "",
    domicilioCompleto: "",
    referenciaProveedor: "",
    concepto: "",
    observaciones: "",
    referenciaBancaria: "",
    monto: "",
    moneda: "",
    tipoPago: 1,
    destination_account_id: "",
    supervisor_user: "",
    supervisor_password: "",
    supervisor_id: null,
    file_solicitud: null,
    file_anticipo: null,
    file_proforma: null,
    importer_exporter: "",
    customs_name: "",
    operation_type_name: "",
    master_bl: "",
    house_bl: "",
    container1: "",
    container2: "",
    customer_reference: "",
    client_balance: "",
    economic_number: "",
    bultos: "",
    paquetes: "",
};

const DOC_CONFIG = {
    ANTICIPO: {
        file_solicitud: {
            labelKey: "file_solicitud",
            defaultLabel: "Solicitud",
            required: true,
        },
        file_anticipo: {
            labelKey: "file_anticipo",
            defaultLabel: "Anticipo",
            required: false,
        },
        file_proforma: {
            labelKey: "file_proforma",
            defaultLabel: "Proforma",
            required: false,
        },
    },
    FINANCIADO: {
        file_proforma: {
            labelKey: "file_proforma",
            defaultLabel: "Proforma",
            required: true,
        },
        file_solicitud: {
            labelKey: "file_solicitud",
            defaultLabel: "Solicitud",
            required: true,
        },
    },
};

const getPaymentTypeKey = (tipoPago) => {
    const value = Number(tipoPago);
    if (value === 1) return "ANTICIPO";
    if (value === 2) return "FINANCIADO";
    return null;
};

const buildWizardFromOperation = (
    operationData = {},
    mode = PAYMENT_WIZARD_MODES.STANDARD
) => {

    const commonBase = {
        referenciaNexen: operationData.reference,
        usuario: operationData.user?.name,
        client_id: operationData.client_id,
        client_name: operationData.client?.name,
        traffic_type_id: operationData.traffic_type_id,
        traffic_type_name:
            operationData.traffic_type?.name || operationData.traffic_type_name,
    };

    if (mode === PAYMENT_WIZARD_MODES.MARITIME) {
        return {
            ...commonBase,
            courier_id: operationData.courier_id,
            courier_name: operationData.courier?.name,
            importer_exporter: operationData.import_export?.name,
            customs_name: operationData.customs_office?.name,
            operation_type_name: operationData.type_operation?.name,
            guia: operationData.master_bl,
            pedimento: operationData.customs_key?.name,
            master_bl: operationData.master_bl,
            house_bl: operationData.house_bl,
            container1: operationData.container_one,
            container2: operationData.container_two,
            customer_reference: operationData.client_reference,
            client_balance: operationData.client_balance,
            economic_number: operationData.economic_number,
            bultos: operationData.items_count,
            paquetes: operationData.packages_count,
        };
    }

    const clientId = operationData.client_id;
    const clientName = operationData.client?.name;
    const courierId = operationData.courier_id;
    const courierName = operationData.courier?.name;
    const trafficTypeId = operationData.traffic_type_id;
    const trafficTypeName = operationData.traffic_type?.name;

    return {
        referenciaNexen: operationData.reference,
        usuario: operationData.user?.name,
        client_id: clientId,
        client_name: clientName,
        courier_id: courierId,
        courier_name: courierName,
        traffic_type_id: trafficTypeId,
        traffic_type_name: trafficTypeName,
        guia: operationData.guide_number,
        pedimento: operationData.pedimento_number,
    };
};

// buildPaymentReference YA NO SE USA Y SE ELIMINA

const buildStepsConfig = (t, mode = PAYMENT_WIZARD_MODES.STANDARD) => {
    let step1;

    if (mode === PAYMENT_WIZARD_MODES.MARITIME) {
    
        step1 = [
            {
                label: t("reference", "Referencia"),
                name: "referenciaNexen",
                id: "payment_reference",
                type: "text",
                colSize: 3,
                icon: "bi bi-hash",
                required: true,
                disabled: true,
            },
            {
                label: t("user-petition", "Usuario que solicita"),
                name: "usuario",
                id: "payment_user",
                type: "text",
                colSize: 3,
                icon: "bi bi-person-circle",
                required: true,
                disabled: true,
            },
            {
                label: t("importer_exporter", "Importador / Exportador"),
                name: "importer_exporter",
                id: "payment_importer_exporter",
                type: "text",
                colSize: 3,
                icon: "bi bi-people",
                disabled: true,
            },
            {
                label: t("client", "Cliente"),
                name: "client_name",
                id: "payment_client_name",
                type: "text",
                colSize: 3,
                icon: "bi bi-building",
                required: true,
                disabled: true,
            },
            { name: "client_id", id: "payment_client_id", type: "hidden" },
            {
                label: t("customs", "Aduana"),
                name: "customs_name",
                id: "payment_customs",
                type: "text",
                colSize: 4,
                icon: "bi bi-bank",
                disabled: true,
            },
            {
                label: t("traffic_type", "Tipo Tráfico"),
                name: "traffic_type_name",
                id: "payment_traffic_type_name",
                type: "text",
                colSize: 4,
                icon: "bi bi-diagram-3",
                disabled: true,
            },
            {
                label: t("operation_type", "Tipo de operación"),
                name: "operation_type_name",
                id: "payment_operation_type",
                type: "text",
                colSize: 4,
                icon: "bi bi-arrow-left-right",
                disabled: true,
            },
            { name: "traffic_type_id", id: "payment_traffic_type_id", type: "hidden" },
            {
                label: t("pedimento", "Clave de pedimento"),
                name: "pedimento",
                id: "payment_pedimento",
                type: "text",
                colSize: 4,
                icon: "bi bi-file-earmark-text",
                disabled: true,
            },
            {
                label: t("master_bl", "Master B/L"),
                name: "master_bl",
                id: "payment_master_bl",
                type: "text",
                colSize: 4,
                icon: "bi bi-file-earmark",
                disabled: true,
            },
            {
                label: t("house_bl", "House B/L"),
                name: "house_bl",
                id: "payment_house_bl",
                type: "text",
                colSize: 4,
                icon: "bi bi-file-earmark",
                disabled: true,
            },
            {
                label: t("container1", "Contenedor 1"),
                name: "container1",
                id: "payment_container1",
                type: "text",
                colSize: 4,
                icon: "bi bi-box-seam",
                disabled: true,
            },
            {
                label: t("container2", "Contenedor 2"),
                name: "container2",
                id: "payment_container2",
                type: "text",
                colSize: 4,
                icon: "bi bi-box-seam",
                disabled: true,
            },
            {
                label: t("customer_reference", "Referencia del cliente"),
                name: "customer_reference",
                id: "payment_customer_reference",
                type: "text",
                colSize: 4,
                icon: "bi bi-tag",
                disabled: true,
            },
            {
                label: t("economic_number", "Número económico"),
                name: "economic_number",
                id: "payment_economic_number",
                type: "text",
                colSize: 4,
                icon: "bi bi-123",
                disabled: true,
            },
            {
                label: t("bultos", "Bultos"),
                name: "bultos",
                id: "payment_bultos",
                type: "text",
                colSize: 4,
                icon: "bi bi-box",
                disabled: true,
            },
            {
                label: t("packages", "Paquetes"),
                name: "paquetes",
                id: "payment_paquetes",
                type: "text",
                colSize: 4,
                icon: "bi bi-boxes",
                disabled: true,
            },
        ];
    } else {
        step1 = [
            {
                label: t("reference", "Referencia"),
                name: "referenciaNexen",
                id: "payment_reference",
                type: "text",
                colSize: 3,
                icon: "bi bi-hash",
                required: true,
                disabled: true,
            },
            {
                label: t("user-petition", "Usuario que solicita"),
                name: "usuario",
                id: "payment_user",
                type: "text",
                colSize: 3,
                icon: "bi bi-person-circle",
                required: true,
                disabled: true,
            },
            {
                label: t("client", "Cliente"),
                name: "client_name",
                id: "payment_client_name",
                type: "text",
                colSize: 3,
                icon: "bi bi-building",
                required: true,
                disabled: true,
            },
            {
                label: t("operator", "Mensajería"),
                name: "courier_name",
                id: "payment_courier_name",
                type: "text",
                colSize: 3,
                icon: "bi bi-truck",
                disabled: true,
            },
            { name: "client_id", id: "payment_client_id", type: "hidden" },
            {
                label: t("guide_or_container", "Guía / Contenedor"),
                name: "guia",
                id: "payment_guide",
                type: "text",
                colSize: 4,
                icon: "bi bi-box-seam",
                disabled: true,
            },
            {
                label: t("pedimento", "No. Pedimento"),
                name: "pedimento",
                id: "payment_pedimento",
                type: "text",
                colSize: 4,
                icon: "bi bi-file-earmark-text",
                disabled: true,
            },
            {
                label: t("traffic_type", "Tipo Tráfico"),
                name: "traffic_type_name",
                id: "payment_traffic_type_name",
                type: "text",
                colSize: 4,
                icon: "bi bi-diagram-3",
                disabled: true,
            },
            { name: "courier_id", id: "payment_courier_id", type: "hidden" },
            { name: "traffic_type_id", id: "payment_traffic_type_id", type: "hidden" },
        ];
    }

    const step2 = [
        {
            label: t("destination_account", "Cuenta Destino"),
            name: "destination_account_id",
            id: "payment_destination_account_id",
            type: "select",
            endpoint: "/destination_accounts/actives",
            colSize: 12,
            icon: "bi bi-bank",
            required: true,
            validationType: "selectRequired",
        },
        {
            label: t("business_name", "Razón Social"),
            name: "razonSocial",
            id: "payment_razon_social",
            type: "text",
            colSize: 12,
            icon: "bi bi-building-check",
            disabled: true,
        },
        {
            label: t("rfc", "RFC"),
            name: "rfc",
            id: "payment_rfc",
            type: "text",
            colSize: 6,
            icon: "bi bi-card-text",
            disabled: true,
        },
        {
            label: t("bank", "Banco"),
            name: "banco",
            id: "payment_banco",
            type: "text",
            colSize: 6,
            icon: "bi bi-bank2",
            disabled: true,
        },
        {
            label: t("account", "Cuenta"),
            name: "cuenta",
            id: "payment_cuenta",
            type: "text",
            colSize: 6,
            icon: "bi bi-credit-card-2-front",
            disabled: true,
        },
        {
            label: t("clabe", "CLABE"),
            name: "clabe",
            id: "payment_clabe",
            type: "text",
            colSize: 6,
            icon: "bi bi-calculator",
            disabled: true,
        },
        {
            label: t("swift_aba", "SWIFT / ABA"),
            name: "swift",
            id: "payment_swift",
            type: "text",
            colSize: 6,
            icon: "bi bi-globe2",
            disabled: true,
        },
        {
            label: t("intermediary_bank", "Banco Intermediario"),
            name: "bancoIntermediario",
            id: "payment_banco_intermediario",
            type: "text",
            colSize: 6,
            icon: "bi bi-bank",
            disabled: true,
        },
        {
            label: t("full_address", "Domicilio Completo"),
            name: "domicilioCompleto",
            id: "payment_domicilio_completo",
            type: "textarea",
            colSize: 12,
            icon: "bi bi-geo-alt",
            rows: 2,
            disabled: true,
        },
        {
            label: t("provider_reference", "Referencia Proveedor"),
            name: "referenciaProveedor",
            id: "payment_referencia_proveedor",
            type: "text",
            colSize: 12,
            icon: "bi bi-tag",
            disabled: true,
        },
    ];

    const step3 = [
        {
            label: t("concept", "Concepto"),
            name: "concepto",
            id: "payment_concepto",
            type: "select",
            endpoint: "/concepts/active",
            colSize: 6,
            icon: "bi bi-journal-text",
            validationType: "selectRequired",
            required: true,
        },
        {
            label: t("observations", "Observaciones"),
            name: "observaciones",
            id: "payment_observaciones",
            type: "textarea",
            colSize: 6,
            icon: "bi bi-chat-left-dots",
            rows: 2,
            validationType: "safeText",
            required: false,
        },
        {
            label: t("bank_reference", "Referencia Bancaria"),
            name: "referenciaBancaria",
            id: "payment_referencia_bancaria",
            type: "text",
            colSize: 6,
            icon: "bi bi-receipt",
            validationType: "safeText",
        },
        {
            label: t("amount", "Monto"),
            name: "monto",
            id: "payment_monto",
            type: "number",
            colSize: 3,
            icon: "bi bi-currency-exchange",
            onlyIntegers: false,
            allowDecimals: true,
            required: true,
            validationType: "numberRequired",
        },
        {
            label: t("currency", "Moneda"),
            name: "moneda",
            id: "payment_moneda",
            type: "select",
            endpoint: "/currency/active",
            colSize: 3,
            icon: "bi bi-cash-coin",
            required: true,
            validationType: "selectRequired",
        },
    ];

    return { step1, step2, step3 };
};

const buildReviewRows = (t, form, mode = PAYMENT_WIZARD_MODES.STANDARD) => {
    if (mode === PAYMENT_WIZARD_MODES.MARITIME) {
        return [
            [t("reference_nexen", "Referencia Nexen"), form.referenciaNexen],
            [t("user", "Usuario"), form.usuario],
            [t("importer_exporter", "Importador / Exportador"), form.importer_exporter],
            [t("client", "Cliente"), form.client_name],
            [t("customs", "Aduana"), form.customs_name],
            [t("traffic_type", "Tipo Tráfico"), form.traffic_type_name],
            [t("operation_type", "Tipo de operación"), form.operation_type_name],
            [t("pedimento", "Clave de pedimento"), form.pedimento],
            [t("master_bl", "Master B/L"), form.master_bl],
            [t("house_bl", "House B/L"), form.house_bl],
            [t("container1", "Contenedor 1"), form.container1],
            [t("container2", "Contenedor 2"), form.container2],
            [t("customer_reference", "Referencia del cliente"), form.customer_reference],
            [
                t("economic_number", "Número económico"),
                form.economic_number || "n/a",
            ],
            [t("bultos", "Bultos"), form.bultos],
            [t("packages", "Paquetes"), form.paquetes],
            [t("amount", "Monto"), form.monto],
            [t("currency", "Moneda"), form.moneda],
            [t("payment_type", "Tipo de Pago"), form.tipoPago],
        ];
    }

    return [
        [t("reference_nexen", "Referencia Nexen"), form.referenciaNexen],
        [t("user", "Usuario"), form.usuario],
        [t("client", "Cliente"), form.client_name],
        [t("operator", "Mensajería"), form.courier_name],
        [t("guide_or_container", "Guía / Contenedor"), form.guia],
        [t("pedimento", "No. Pedimento"), form.pedimento],
        [t("traffic_type", "Tipo Tráfico"), form.traffic_type_name],
        [t("business_name", "Razón Social"), form.razonSocial],
        [t("rfc", "RFC"), form.rfc],
        [t("bank", "Banco"), form.banco],
        [t("account", "Cuenta"), form.cuenta],
        [t("clabe", "CLABE"), form.clabe || "n/a"],
        [t("swift_aba", "SWIFT / ABA"), form.swift || "n/a"],
        [t("intermediary_bank", "Banco Intermediario"), form.bancoIntermediario || "n/a"],
        [t("full_address", "Domicilio Completo"), form.domicilioCompleto],
        [t("provider_reference", "Referencia Proveedor"), form.referenciaProveedor || "n/a"],
        [t("bank_reference", "Referencia Bancaria"), form.referenciaBancaria],
        [t("amount", "Monto"), form.monto],
        [t("currency", "Moneda"), form.moneda],
        [t("payment_type", "Tipo de Pago"), form.tipoPago],
    ];
};

const FileUploadField = ({ label, name, onChange, accept = "application/pdf" }) => (
    <div className="mb-3">
        <label className="form-label fw-semibold">{label}</label>
        <input
            type="file"
            className="form-control"
            accept={accept}
            onChange={(e) => onChange(name, e.target.files?.[0] || null)}
        />
    </div>
);

const PaymentRequestWizardModal = ({
                                       isOpen,
                                       onClose,
                                       operationData,
                                       mode = PAYMENT_WIZARD_MODES.STANDARD,
                                       saveEndpoint = "/payment-requests/create",
                                       isRectified = false,
                                   }) => {
    const [form, setForm] = useState(initialWizardState);
    const [step, setStep] = useState(1);
    const [labels, setLabels] = useState({});
    const [stepsConfig, setStepsConfig] = useState({
        step1: [],
        step2: [],
        step3: [],
    });

    const [isConceptOtros, setIsConceptOtros] = useState(false);
    const [otrosConceptValue, setOtrosConceptValue] = useState(null);

    const [supervisorAuth, setSupervisorAuth] = useState({
        status: "idle",
        message: "",
    });

    useEffect(() => {
        (async () => {
            const languageId = await useModuleTranslations();
            const lbl =
                (await loadModuleJson("payment-requests", languageId, "labels")) ||
                {};
            setLabels(lbl);
        })();
    }, []);

    const t = (key, fallback) => labels[key] || fallback || key;

    useEffect(() => {
        const localT = (key, fallback) => labels[key] || fallback || key;
        const cfg = buildStepsConfig(localT, mode);
        setStepsConfig(cfg);
    }, [labels, mode]);

    const { step1, step2, step3 } = stepsConfig;

    useEffect(() => {
        const fetchConcepts = async () => {
            try {
                const res = await apiService.get("/concepts/active");
                const list = res?.data || res;
                if (Array.isArray(list)) {
                    const otros = list.find((item) => {
                        const txt = (
                            item.name ||
                            item.description ||
                            item.label ||
                            item.concept ||
                            ""
                        )
                            .toString()
                            .trim()
                            .toUpperCase();
                        return txt === "OTROS";
                    });
                    if (otros) {
                        setOtrosConceptValue(
                            otros.id ?? otros.value ?? otros.code ?? null
                        );
                    }
                }
            } catch (e) {
                console.error("No se pudo cargar catálogo de conceptos", e);
            }
        };
        fetchConcepts();
    }, []);

    const validationFields = useMemo(() => {
        const raw = [...step2, ...step3];
        return raw.map((f) => ({
            name: f.name,
            type: f.type,
            validationType: f.validationType,
            required: f.required,
            minLength: f.minLength,
            maxLength: f.maxLength,
        }));
    }, [step2, step3]);

    const {
        validationStates,
        validateField,
        isFormValid,
        hasInvalidFields,
    } = useValidation(validationFields, form);

    useEffect(() => {
        if (!isOpen) return;

        // YA NO SE GENERA REFERENCIA AQUÍ.
        const base = buildWizardFromOperation(operationData || {}, mode);

        setStep(1);
        setIsConceptOtros(false);
        setSupervisorAuth({ status: "idle", message: "" });

        setForm({
            ...initialWizardState,
            ...base, // base.referenciaNexen ya viene de operationData.reference
        });
    }, [isOpen, operationData, mode]);

    const loadDestinationAccount = async (id) => {
        if (!id) {
            setForm((prev) => ({
                ...prev,
                destination_account_id: "",
                razonSocial: "",
                rfc: "",
                banco: "",
                cuenta: "",
                clabe: "",
                swift: "",
                bancoIntermediario: "",
                domicilioCompleto: "",
                referenciaProveedor: "",
            }));
            return;
        }

        try {
            const res = await apiService.get(`/destination_accounts/${id}`);
            const data = res?.data || res;
            if (!data) return;
            setForm((prev) => ({
                ...prev,
                destination_account_id: data.id,
                razonSocial: data.business_name,
                rfc: data.rfc,
                banco: data.bank_name,
                cuenta: data.account_number,
                clabe: data.clabe_number,
                swift: data.swift_abba,
                bancoIntermediario: data.intermediary_bank,
                domicilioCompleto: data.full_address,
                referenciaProveedor: data.operator_name,
            }));
        } catch (e) {
            console.error("Error cargando cuenta destino", e);
        }
    };

    const handleFieldChange = (field, rawValue) => {
        const isObs = field.name === "observaciones";
        const effectiveRequired =
            field.required || (isObs && isConceptOtros === true);

        const cleaned = validateField(
            field.name,
            rawValue,
            field.validationType,
            effectiveRequired,
            field.type,
            field.minLength,
            field.maxLength
        );

        if (field.name === "destination_account_id") {
            loadDestinationAccount(cleaned);
            return;
        }

        if (field.name === "concepto") {
            let isOtros = false;
            if (otrosConceptValue != null) {
                isOtros = cleaned === otrosConceptValue;
            } else if (typeof cleaned === "string") {
                isOtros = cleaned.toUpperCase().includes("OTROS");
            }
            setIsConceptOtros(isOtros);
            const obsField = step3.find((f) => f.name === "observaciones");
            if (obsField) {
                const obsRequired = isOtros;
                validateField(
                    "observaciones",
                    form.observaciones,
                    obsField.validationType,
                    obsRequired,
                    obsField.type,
                    obsField.minLength,
                    obsField.maxLength
                );
            }
        }

        setForm((prev) => ({
            ...prev,
            [field.name]: cleaned,
        }));
    };

    const handleFileChange = (name, file) => {
        setForm((prev) => ({
            ...prev,
            [name]: file,
        }));
    };

    const validateSupervisorCredentials = async () => {
        try {
            const payload = {
                username: form.supervisor_user,
                password: form.supervisor_password,
            };

            const res = await apiService.post(
                "/users/supervisor/authorize",
                payload
            );

            const data = res?.data || res;
            const ok = data?.status === true;

            if (!ok) {
                setSupervisorAuth({
                    status: "error",
                    message:
                        data?.message ||
                        t(
                            "supervisor_bad_credentials",
                            "Usuario o contraseña incorrectos"
                        ),
                });
                return false;
            }

            setSupervisorAuth({
                status: "success",
                message:
                    data?.message ||
                    t("supervisor_authorized", "Supervisor autorizado"),
            });

            const id =
                data?.data?.id ??
                data?.user_id ??
                null;

            if (id) {
                setForm((prev) => ({
                    ...prev,
                    supervisor_id: id,
                }));
            }

            return true;
        } catch (e) {
            const msg =
                e?.response?.data?.message ||
                t(
                    "supervisor_bad_credentials",
                    "Usuario o contraseña incorrectos"
                );

            setSupervisorAuth({
                status: "error",
                message: msg,
            });
            return false;
        }
    };

    const handleBack = () => setStep((prev) => Math.max(prev - 1, 1));

    const handleNext = async () => {
        if (step === 2) {
            const destField = step2.find((f) => f.name === "destination_account_id");
            if (destField) {
                validateField(
                    "destination_account_id",
                    form.destination_account_id,
                    destField.validationType,
                    true,
                    destField.type,
                    destField.minLength,
                    destField.maxLength
                );
            }

            if (!form.destination_account_id) {
                await SweetAlert("warning", {
                    title: t("required_field", "Campo requerido"),
                    text: t(
                        "destination_account_required",
                        "Debes seleccionar una cuenta destino para continuar."
                    ),
                });
                return;
            }
        }

        if (step === 3) {
            const isConceptId10 = String(form.concepto) === "10";

            if (isConceptId10 && !form.observaciones?.trim()) {
                const obsField = step3.find((f) => f.name === "observaciones");
                if (obsField) {
                    validateField(
                        "observaciones",
                        form.observaciones,
                        obsField.validationType,
                        true,
                        obsField.type,
                        obsField.minLength,
                        obsField.maxLength
                    );
                }

                await SweetAlert("warning", {
                    title: t("required_field", "Campo requerido"),
                    text: t(
                        "observations_required_for_otros",
                        "Si seleccionas el concepto OTROS debes capturar Observaciones."
                    ),
                });
                return;
            }

            if (hasInvalidFields() || !isFormValid()) {
                await SweetAlert("warning", {
                    title: t("fix_errors", "Corrige los errores"),
                    text: t(
                        "fix_errors_detail",
                        "Revisa los campos marcados antes de continuar."
                    ),
                });
                return;
            }
        }

        if (step === 4) {
            const tipoPagoValue = Number(form.tipoPago);
            const isAnticipo = tipoPagoValue === 1;
            const isFinanciado = tipoPagoValue === 2;

            const docConfigKey = getPaymentTypeKey(tipoPagoValue);
            const cfg = docConfigKey ? DOC_CONFIG[docConfigKey] : {};
            const missingDocs = [];

            Object.entries(cfg).forEach(([fieldName, cfgField]) => {
                if (cfgField.required && !form[fieldName]) {
                    const label = t(cfgField.labelKey, cfgField.defaultLabel);
                    missingDocs.push(label);
                }
            });

            const missingFields = [];

            if (isFinanciado) {
                if (!form.supervisor_user?.trim()) {
                    missingFields.push(
                        t("supervisor_user", "Usuario supervisor")
                    );
                }
                if (!form.supervisor_password?.trim()) {
                    missingFields.push(
                        t("supervisor_password", "Contraseña supervisor")
                    );
                }
            }

            if (missingDocs.length || missingFields.length) {
                await SweetAlert("warning", {
                    title: t("missing_docs", "Faltan datos"),
                    text: t(
                        "missing_docs_text",
                        "Completa los documentos y campos obligatorios antes de continuar."
                    ),
                });
                return;
            }

            if (isFinanciado && supervisorAuth.status !== "success") {
                const ok = await validateSupervisorCredentials();
                if (!ok) return;
            }
        }

        setStep((prev) => Math.min(prev + 1, 5));
    };

    const handleConfirm = async () => {
        try {
            const formData = new FormData();

            formData.append("operation_id", operationData.id);
            formData.append("destination_account_id", form.destination_account_id);
            formData.append("concept_id", form.concepto);
            formData.append("amount", form.monto);
            formData.append("payment_type_id", form.tipoPago);
            formData.append("traffic_type_id", form.traffic_type_id);
            formData.append("currency_id", form.moneda);
            formData.append("is_rectified", isRectified ? 1 : 0);

            const originModule =
                mode === PAYMENT_WIZARD_MODES.MARITIME
                    ? "maritime_manifest"
                    : "manifest";
            formData.append("origin_module", originModule);

            if (form.observaciones && form.observaciones.trim()) {
                formData.append("observations", form.observaciones.trim());
            }
            if (form.referenciaBancaria && form.referenciaBancaria.trim()) {
                formData.append("bank_reference", form.referenciaBancaria.trim());
            }

            if (form.file_solicitud) {
                formData.append("file_solicitud", form.file_solicitud);
            }
            if (form.file_anticipo) {
                formData.append("file_anticipo", form.file_anticipo);
            }
            if (form.file_proforma) {
                formData.append("file_proforma", form.file_proforma);
            }

            const res = await apiService.postMultipart(saveEndpoint, formData);

            const ok = res?.status === true || res?.success === true;

            if (!ok) {
                await SweetAlert("error", {
                    title: t("save_error", "No se pudo guardar"),
                    text:
                        res?.message ||
                        t(
                            "save_error_detail",
                            "Ocurrió un error al guardar la solicitud de pago."
                        ),
                });
                return;
            }

            await SweetAlert("success", {
                title: t("saved", "Solicitud guardada"),
                text: t(
                    "saved_detail",
                    "La solicitud de pago se registró correctamente."
                ),
            });

            onClose?.();
        } catch (e) {
            console.error("Error guardando solicitud de pago", e);

            await SweetAlert("error", {
                title: t("save_error", "No se pudo guardar"),
                text:
                    e?.response?.data?.message ||
                    t(
                        "save_error_detail",
                        "Ocurrió un error inesperado al guardar la solicitud de pago."
                    ),
            });
        }
    };

    if (!isOpen) return null;

    const renderFieldsGrid = (fields) => (
        <div className="row me-2 ms-2">
            {fields.map((field) => {
                const colCls = `col-md-${field.colSize || 12} mb-2`;
                const value = form[field.name] ?? "";
                const effectiveRequired =
                    field.required ||
                    (field.name === "observaciones" && isConceptOtros);

                if (field.type === "select") {
                    return (
                        <div className={colCls} key={field.id || field.name}>
                            <SelectField
                                name={field.name}
                                id={field.id}
                                label={field.label}
                                endpoint={field.endpoint}
                                value={value}
                                onChange={(name, val) =>
                                    handleFieldChange(field, val)
                                }
                                validationState={validationStates[field.name]}
                                disabled={field.disabled}
                                icon={field.icon}
                            />
                        </div>
                    );
                }

                return (
                    <div className={colCls} key={field.id || field.name}>
                        <InputField
                            type={field.type}
                            name={field.name}
                            id={field.id}
                            label={field.type === "hidden" ? undefined : field.label}
                            value={value}
                            onChange={(e) =>
                                handleFieldChange(
                                    field,
                                    e?.target ? e.target.value : e
                                )
                            }
                            placeholder={field.placeholder}
                            onlyIntegers={field.onlyIntegers}
                            allowDecimals={field.allowDecimals}
                            required={effectiveRequired}
                            disabled={field.disabled}
                            icon={field.icon}
                            rows={field.rows}
                            validationState={validationStates[field.name]}
                        />
                    </div>
                );
            })}
        </div>
    );

    const renderStepContent = () => {
        switch (step) {
            case 1:
                return (
                    <>
                        <h5 className="fw-semibold mb-4 text-center">
                            {t("general_data", "Datos Generales")}
                        </h5>
                        {renderFieldsGrid(step1)}
                    </>
                );
            case 2:
                return (
                    <>
                        <h5 className="fw-semibold mb-4 text-center">
                            {t("destination_account_title", "Cuenta Destino")}
                        </h5>
                        {renderFieldsGrid(step2)}
                    </>
                );
            case 3:
                return (
                    <>
                        <h5 className="fw-semibold mb-4 text-center">
                            {t("payment_info", "Información de Pago")}
                        </h5>
                        {renderFieldsGrid(step3)}
                    </>
                );
            case 4: {
                const tipoPagoValue = Number(form.tipoPago);
                const isAnticipo = tipoPagoValue === 1;
                const isFinanciado = tipoPagoValue === 2;

                return (
                    <>
                        <h5 className="fw-semibold mb-4 text-center">
                            {t("documents_title", "Documentos")}
                        </h5>

                        <div className="d-flex justify-content-center gap-4 mb-4">
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="radio"
                                    id="tipoAnticipo"
                                    checked={isAnticipo}
                                    onChange={() => {
                                        setForm((prev) => ({
                                            ...prev,
                                            tipoPago: 1,
                                        }));
                                        setSupervisorAuth({
                                            status: "idle",
                                            message: "",
                                        });
                                    }}
                                />
                                <label
                                    className="form-check-label fw-semibold"
                                    htmlFor="tipoAnticipo"
                                >
                                    {t("advance", "Anticipo")}
                                </label>
                            </div>
                            <div className="form-check">
                                <input
                                    className="form-check-input"
                                    type="radio"
                                    id="tipoFinanciado"
                                    checked={isFinanciado}
                                    onChange={() => {
                                        setForm((prev) => ({
                                            ...prev,
                                            tipoPago: 2,
                                        }));
                                        setSupervisorAuth({
                                            status: "idle",
                                            message: "",
                                        });
                                    }}
                                />
                                <label
                                    className="form-check-label fw-semibold"
                                    htmlFor="tipoFinanciado"
                                >
                                    {t("financed", "Financiado")}
                                </label>
                            </div>
                        </div>

                        {isAnticipo ? (
                            <>
                                <div className="row">
                                    <div className="col-md-6">
                                        <FileUploadField
                                            label={t("file_solicitud", "Solicitud")}
                                            name="file_solicitud"
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <FileUploadField
                                            label={t("file_anticipo", "Anticipo")}
                                            name="file_anticipo"
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                </div>
                                <hr className="my-3" />
                                <div className="row">
                                    <div className="col-md-12">
                                        <FileUploadField
                                            label={t("file_proforma", "Proforma")}
                                            name="file_proforma"
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="row mb-3">
                                    <div className="col-md-6">
                                        <InputField
                                            type="text"
                                            name="supervisor_user"
                                            id="payment_supervisor_user"
                                            label={t(
                                                "supervisor_user",
                                                "Usuario Supervisor"
                                            )}
                                            value={form.supervisor_user}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    supervisor_user: e.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <InputField
                                            type="password"
                                            name="supervisor_password"
                                            id="payment_supervisor_password"
                                            label={t(
                                                "supervisor_password",
                                                "Contraseña de supervisor"
                                            )}
                                            value={form.supervisor_password}
                                            onChange={(e) =>
                                                setForm((prev) => ({
                                                    ...prev,
                                                    supervisor_password:
                                                    e.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    {supervisorAuth.status === "error" && (
                                        <div className="col-12 mt-2">
                                            <span className="badge bg-danger">
                                                {supervisorAuth.message ||
                                                    t(
                                                        "supervisor_bad_credentials",
                                                        "Usuario o contraseña incorrectos"
                                                    )}
                                            </span>
                                        </div>
                                    )}
                                    {supervisorAuth.status === "success" && (
                                        <div className="col-12 mt-2">
                                            <span className="badge bg-success">
                                                {supervisorAuth.message ||
                                                    t(
                                                        "supervisor_authorized",
                                                        "Supervisor autorizado"
                                                    )}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="row">
                                    <div className="col-md-6">
                                        <FileUploadField
                                            label={t("file_proforma", "Proforma")}
                                            name="file_proforma"
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                    <div className="col-md-6">
                                        <FileUploadField
                                            label={t("file_solicitud", "Solicitud")}
                                            name="file_solicitud"
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                    </>
                );
            }
            case 5:
            default: {
                const reviewRows = buildReviewRows(t, form, mode);

                return (
                    <>
                        <h5 className="fw-semibold mb-4 text-center">
                            {t(
                                "review_title",
                                "¿Estás seguro que la información es correcta?"
                            )}
                        </h5>
                        <div className="border rounded-3 bg-light">
                            <table className="table table-sm mb-0">
                                <tbody>
                                {reviewRows.map(([label, value]) => (
                                    <tr key={label}>
                                        <th
                                            style={{ width: "30%" }}
                                            className="bg-body-secondary fw-semibold"
                                        >
                                            {label}:
                                        </th>
                                        <td>{value || "N/A"}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                );
            }
        }
    };

    const customButtons = [];

    if (step > 1) {
        customButtons.push({
            label: "Anterior",
            className: "btn-light d-flex align-items-center",
            type: "button",
            icon: <i className="bi bi-arrow-left" />,
            onClick: handleBack,
        });
    }

    if (step < 5) {
        customButtons.push({
            label: "Siguiente",
            className: "btn-primary d-flex align-items-center",
            type: "button",
            icon: <i className="bi bi-arrow-right" />,
            onClick: handleNext,
        });
    } else {
        customButtons.push({
            label: "Confirmar (vista previa)",
            className: "btn-success d-flex align-items-center",
            type: "button",
            icon: <i className="bi bi-check-circle" />,
            onClick: handleConfirm,
        });
    }

    const stepsLabels = {
        1: t("general_data", "Datos Generales"),
        2: t("destination_account_title", "Cuenta Destino"),
        3: t("payment_info", "Información de Pago"),
        4: t("documents_title", "Documentos"),
        5: t("review", "Revisión"),
    };

    return (
        <Modal
            title={t("wizard_title", "Solicitud de pagos")}
            onClose={onClose}
            size="modal-xl"
            hideSaveButton={true}
            disableFormWrapper={false}
            customButtons={customButtons}
        >
            <div className="mb-4">
                <div className="d-flex justify-content-center flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((id) => {
                        const active = id === step;
                        return (
                            <div
                                key={id}
                                className={`px-3 py-2 rounded-pill small ${
                                    active
                                        ? "bg-primary text-white"
                                        : "bg-light text-muted"
                                }`}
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
                        style={{ width: `${(step / 5) * 100}%` }}
                        aria-valuenow={step}
                        aria-valuemin="0"
                        aria-valuemax={5}
                    ></div>
                </div>
            </div>

            {renderStepContent()}
        </Modal>
    );
};

export default PaymentRequestWizardModal;
