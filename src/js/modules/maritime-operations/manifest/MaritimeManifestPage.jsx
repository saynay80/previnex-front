import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Section from "@/components/security/Section";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { showLoader, hideLoader } from "@/components/global/globalLoader";
import SweetAlert from "@/components/sweet/SweetAlert";
import apiService from "@/services/apiService";
import { getMaritimeManifestFormConfig } from "./MaritimeManifestFormConfig";
import MaritimeOperationDocumentsPanel from "./files/MaritimeOperationDocumentsPanel";
import PaymentRequestPanel from "@/modules/maritime-operations/payments/PaymentRequestPanel";
import PaymentRequestWizardModal, {
    PAYMENT_WIZARD_MODES,
} from "@/modules/maritime-operations/payments/PaymentRequestWizardModal";
import MaritimePaymentDetailsModal from "./payments/MaritimePaymentDetailsModal";
import InvoicesPanel from "@/components/invoices/InvoicesPanel.jsx";
import InvoicesWizardModal from "@/components/invoices/InvoicesWizardModal.jsx";
import InvoicesListModal from "@/components/invoices/InvoicesDetailsModal.jsx";


const STORAGE_KEY = "redirectParam";
const STATUS_FIELD = "operation_status_id";
const CLOSE_VALUE = 3;

const MaritimeManifestPage = () => {
    const navigate = useNavigate();

    const [bootLoading, setBootLoading] = useState(true);
    const [config, setConfig] = useState(null);
    const [reloadKey, setReloadKey] = useState(Date.now());
    const [redirectData, setRedirectData] = useState(null);
    const [formMode, setFormMode] = useState("auto");
    const [tableTexts, setTableTexts] = useState(null);
    const [isRectified, setIsRectified] = useState(false);
    const [operationFormData, setOperationFormData] = useState({});
    const [showPaymentWizard, setShowPaymentWizard] = useState(false);
    const [showPaymentDetails, setShowPaymentDetails] = useState(false);
    const [showInvoicesDetails, setShowInvoicesDetails] = useState(false);

    const [showInvoicesWizard, setShowInvoicesWizard] = useState(false);

    const reloadForm = useCallback(() => setReloadKey(Date.now()), []);
    const goBack = useCallback(() => navigate("/maritime-operations"), [navigate]);

    const runWithLoader = useCallback(async (fn) => {
        showLoader();
        try {
            return await fn();
        } finally {
            hideLoader();
        }
    }, []);

    const fetchOperationData = useCallback(async (operationId, rectifiedFlag) => {
        if (!operationId) return;

        const showUrl = rectifiedFlag
            ? `/maritime-operations/show/rectify/${operationId}`
            : `/maritime-operations/show/${operationId}`;

        const opRes = await apiService.get(showUrl);
        if (!opRes || !opRes.data) return;

        const data = opRes.data;
        setOperationFormData(data);

        const nextRectFlag = !!data.parent_operation_id || !!rectifiedFlag;
        setIsRectified(nextRectFlag);

        const s = Number(data.operation_status_id);
        if (!Number.isNaN(s)) {
            const nextMode = s >= CLOSE_VALUE ? "view" : "auto";
            setFormMode(nextMode);

            setRedirectData((prev) => {
                const base = prev || { operation_id: operationId };
                const merged = {
                    ...base,
                    operation_id: operationId,
                    operation_status_id: s,
                    is_rectified: nextRectFlag,
                };

                if (
                    prev &&
                    prev.operation_id === merged.operation_id &&
                    prev.operation_status_id === merged.operation_status_id &&
                    prev.is_rectified === merged.is_rectified
                ) {
                    return prev;
                }

                localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
                return merged;
            });
        }
    }, []);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        let parsed = null;

        if (saved) {
            try {
                parsed = JSON.parse(saved);
            } catch {
                parsed = null;
            }
        }
        console.log(parsed)
        if (!parsed || !parsed.operation_id) {
            navigate("/maritime-operations");
            return;
        }
        if (parsed.traffic_type_id && String(parsed.traffic_type_id) !== "1") {
            SweetAlert("warning", {
                title: "Cuidado",
                text: "La operación seleccionada no es de tipo marítima.",
            });
            navigate("/maritime-operations");
            return;
        }

        setRedirectData(parsed);

        runWithLoader(async () => {
            const languageId = await useModuleTranslations();
            const table = await loadModuleJson("table", languageId);
            const labels = await loadModuleJson("maritime_operations", languageId, "labels");
            const t = (key) => labels[key] || key;

            setTableTexts(table?.table || null);

            const initialStatusId = Number(parsed.operation_status_id ?? 0);
            const rectifiedFlag = !!parsed.rectified || !!parsed.is_rectified;

            setIsRectified(rectifiedFlag);
            setFormMode(initialStatusId >= CLOSE_VALUE ? "view" : "auto");

            const cfg = getMaritimeManifestFormConfig({
                operationId: parsed.operation_id,
                initialStatusId,
                t,
                rectified: rectifiedFlag,
            });

            setConfig(cfg);

            await fetchOperationData(parsed.operation_id, rectifiedFlag);

            setBootLoading(false);
        });
    }, [navigate, runWithLoader, fetchOperationData]);

    const handleReloadAfterSave = useCallback(async () => {
        reloadForm();

        let opId = redirectData?.operation_id;
        let rectFlag =
            !!redirectData?.is_rectified || !!redirectData?.rectified || isRectified;

        if (!opId) {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    opId = parsed?.operation_id || opId;
                    rectFlag = !!parsed?.is_rectified || !!parsed?.rectified || rectFlag;
                } catch {
                    // Ignore error
                }
            }
        }

        if (opId) {
            await fetchOperationData(opId, rectFlag);
        }
    }, [reloadForm, fetchOperationData, redirectData, isRectified]);

    const handleDataChange = useCallback((data) => {
        setOperationFormData((prev) => ({
            ...(prev || {}),
            ...(data || {}),
        }));

        if (data?.[STATUS_FIELD] != null) {
            const s = Number(data[STATUS_FIELD]);
            const nextMode = s >= CLOSE_VALUE ? "view" : "auto";
            setFormMode((prev) => (prev === nextMode ? prev : nextMode));

            setRedirectData((prev) => {
                if (!prev) return prev;
                const merged = { ...prev, operation_status_id: s };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
                return merged;
            });
        }
    }, []);

    const handleBeforeSave = useCallback(async (formValues) => {
        showLoader();
        try {
            const nextStatus = Number(
                formValues?.[STATUS_FIELD] ?? formValues?.operation_status_id
            );
            if (Number.isNaN(nextStatus)) return true;

            return true;
        } catch {
            await SweetAlert("error", {
                text: "No se pudo validar la operación marítima. Intenta de nuevo.",
            });
            return false;
        } finally {
            hideLoader();
        }
    }, []);

    if (bootLoading || !config) {
        return (
            <div className="d-flex align-items-center justify-content-center" style={{ minHeight: "60vh" }}>
                <div className="spinner-border" role="status" aria-label="Cargando" />
            </div>
        );
    }

    const opId = redirectData?.operation_id;

    const currentStatus = Number(
        operationFormData?.[STATUS_FIELD] ?? redirectData?.operation_status_id ?? 0
    );
    const canRequestPayment = !!opId && currentStatus === CLOSE_VALUE;

    return (
        <div>
            <Section sectionName="maritime_operations_manifest_main">
                {({ sectionName, permissions }) => (
                    <div className="mt-5">
                        <div className="row g-3">
                            <div className="col-lg-10 col-md-9">
                                <div className="card br-10 h-100">
                                    <div className="d-flex align-items-center justify-content-between pt-4 pe-5 ps-5 me-2 ms-2">
                                        <div className="d-flex align-items-center gap-2 tx-primary">
                                            <i className="bi bi-ship" />
                                            <span className="fw-semibold">Operación Marítima</span>
                                        </div>

                                        <div className="d-flex align-items-center gap-2">
                                            {opId && (
                                                <button className="btn btn-secondary btn-sm" onClick={goBack}>
                                                    <i className="bi bi-arrow-left" />{" "}
                                                    {tableTexts?.actions?.back || "Volver a operaciones marítimas"}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <DynamicSmartForm
                                            key={reloadKey}
                                            reloadKey={reloadKey}
                                            mode="card"
                                            formMode={formMode}
                                            autoModeStatusField={STATUS_FIELD}
                                            autoModeViewOn={CLOSE_VALUE}
                                            title={config.titleEdit}
                                            fields={config.fields}
                                            endpointFetch={isRectified ? config.fetchEndpointRectify : config.fetchEndpoint}
                                            endpointSave={isRectified ? config.saveEndpointRectify : config.saveEndpoint}
                                            sharedSelectEndpoint={config.sharedSelectEndpoint}
                                            sectionName={sectionName}
                                            permissions={permissions}
                                            hideSaveIf={() => formMode === "view"}
                                            method={null}
                                            onReload={handleReloadAfterSave}
                                            onDataChange={handleDataChange}
                                            beforeSubmit={handleBeforeSave}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-2 col-md-3 d-flex flex-column gap-2">
                                {/* {false && (
                                    <PaymentRequestPanel
                                        disabled={!canRequestPayment}
                                        onRequestClick={() => {
                                            if (!canRequestPayment) return;
                                            setShowPaymentWizard(true);
                                        }}
                                        onDetailsClick={() => {
                                            if (!canRequestPayment) return;
                                            setShowPaymentDetails(true);
                                        }}
                                    />
                                )} */}

                                <InvoicesPanel
                                    disabled={!opId}
                                    onRequestClick={() => setShowInvoicesWizard(true)}
                                    onDetailsClick={() => setShowInvoicesDetails(true)}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </Section>

            <PaymentRequestWizardModal
                isOpen={showPaymentWizard}
                onClose={() => setShowPaymentWizard(false)}
                operationData={operationFormData}
                mode={PAYMENT_WIZARD_MODES.MARITIME}
                isRectified={isRectified}
            />

            <MaritimePaymentDetailsModal
                isOpen={showPaymentDetails}
                onClose={() => setShowPaymentDetails(false)}
                operationData={operationFormData}
                isRectified={isRectified}
            />

            <InvoicesWizardModal
                isOpen={showInvoicesWizard}
                onClose={() => setShowInvoicesWizard(false)}
                operationData={operationFormData}
                isRectified={isRectified}
                originModule="maritime_manifest"
                saveEndpoint="/invoices/create"
            />

            <Section sectionName="maritime_operations_files_main">
                {({ sectionName, permissions }) => (
                    <div className="mt-4 mb-5 pb-5">
                        <MaritimeOperationDocumentsPanel
                            sectionName={sectionName}
                            permissions={permissions}
                            operationId={opId}
                            isRectified={isRectified}
                            formMode={formMode}
                        />
                    </div>
                )}
            </Section>
            <InvoicesListModal
                isOpen={showInvoicesDetails}
                onClose={() => setShowInvoicesDetails(false)}
                operationData={operationFormData}
                originModule="maritime_manifest"
                isRectified={isRectified}
            />
        </div>
    );
};

export default MaritimeManifestPage;
