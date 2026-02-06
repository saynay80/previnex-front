import React, { useMemo } from "react";
import DynamicSmartForm from "@/components/forms/DynamicSmartForm";

const SELECTS_ENDPOINT = "/operations/value-manifestation/selects";

const ManifestationValueForm = ({
  t,
  operationId,
  loading,
  initialData,
  formRenderKey,
  onReset,
  onSubmitSuccess,
  sectionName,
  permissions,
  isEditing = false,
}) => {
  const fields = useMemo(
    () => [

      { 
        name: "operation_id", 
        type: "hidden", 
        forceSend: true 
      },
      {
        name: "incoterm_id",
        type: "hidden",
        forceSend: true,
      },

      { 
        name: "rfc", 
        label: t("rfc"), 
        type: "text", 
        required: false, 
        colSize: 3,
        readOnly: true,
      },
      { 
        name: "pedimento_number", 
        label: t("pedimento_number"), 
        type: "text", 
        required: false, 
        colSize: 2,
        readOnly: true,
      },
      { 
        name: "patent", 
        label: t("patent"), 
        type: "text", 
        required: false, 
        colSize: 2,
        readOnly: true,
      },
      { 
        name: "aduana_name", 
        label: t("customs_office"), 
        type: "text", 
        required: false, 
        colSize: 3,
        readOnly: true,
      },
      { 
        name: "cove_number", 
        label: t("cove_number"), 
        type: "text", 
        required: false, 
        colSize: 4,
        readOnly: true,
      },
      { 
        name: "incoterm_name", 
        label: t("incoterm"), 
        type: "text", 
        required: false, 
        colSize: 3,
        readOnly: true,
      },
      { 
        name: "exchange_rate", 
        label: t("exchange_rate"), 
        type: "number", 
        required: false, 
        colSize: 2,
        readOnly: true,
      },


      {
        name: "figure_type_id",
        label: t("figure_type"),
        type: "select",
        required: true,
        colSize: 4,
        sourceKey: "figureType",
        optionValue: "id",
        optionLabel: "label",
        placeholder: t("select_figure_type"),
      },
      {
        name: "has_relationship",
        label: t("has_relationship"),
        type: "checkbox",
        colSize: 4,
        icon: "bi-link-45deg",
      },
      {
        name: "valuation_method_id",
        label: t("valuation_method"),
        type: "select",
        required: true,
        colSize: 4,
        sourceKey: "valuationMethod",
        optionValue: "id",
        optionLabel: "name",
        placeholder: t("select_valuation_method"),
      },

      {
        name: "section_precio_pagado",
        type: "custom",
        colSize: 12,
        render: () => (
          <div className="border-top pt-3 mt-4">
            <h6 className="fw-bold text-primary mb-2">
              <i className="bi bi-cash-coin me-2"></i>
              {t("paid_price_section")}
            </h6>
            <p className="text-muted small mb-3">
              {t("paid_price_description")}
            </p>
          </div>
        ),
      },
      {
        name: "paid_date",
        label: t("paid_date"),
        type: "date",
        required: true,
        colSize: 3,
      },
      {
        name: "paid_total",
        label: t("paid_total"),
        type: "number",
        required: true,
        colSize: 3,
        placeholder: "0.00",
        validationType: "number",
        helpText: t("paid_total_help"),
      },
      {
        name: "paid_payment_method_id",
        label: t("paid_payment_method"),
        type: "select",
        required: true,
        colSize: 3,
        sourceKey: "paymentMethod",
        optionValue: "id",
        optionLabel: "name",
        placeholder: t("select_payment_method"),
      },
      {
        name: "paid_currency_id",
        label: t("paid_currency"),
        type: "select",
        required: true,
        colSize: 3,
        sourceKey: "currency",
        optionValue: "id",
        optionLabel: "name",
        placeholder: t("select_currency"),
      },
      {
        name: "paid_exchange_rate",
        label: t("paid_exchange_rate"),
        type: "number",
        required: true,
        colSize: 3,
        placeholder: "0.0000",
        validationType: "number",
        helpText: t("paid_exchange_rate_help"),
      },
      {
        name: "paid_specify",
        label: t("paid_specify"),
        type: "text",
        required: false,
        colSize: 9,
        placeholder: t("paid_specify_placeholder"),
        helpText: t("paid_specify_help"),
      },


      {
        name: "section_precio_por_pagar",
        type: "custom",
        colSize: 12,
        render: () => (
          <div className="border-top pt-3 mt-4">
            <h6 className="fw-bold text-info mb-2">
              <i className="bi bi-calendar-check me-2"></i>
              {t("to_pay_price_section")}
            </h6>
            <p className="text-muted small mb-3">
              {t("to_pay_price_description")}
            </p>
          </div>
        ),
      },
      {
        name: "to_pay_date",
        label: t("to_pay_date"),
        type: "date",
        required: false,
        colSize: 3,
      },
      {
        name: "to_pay_total",
        label: t("to_pay_total"),
        type: "number",
        required: false,
        colSize: 3,
        placeholder: "0.00",
        validationType: "number",
      },
      {
        name: "to_pay_payment_method_id",
        label: t("to_pay_payment_method"),
        type: "select",
        required: false,
        colSize: 3,
        sourceKey: "paymentMethod",
        optionValue: "id",
        optionLabel: "name",
        placeholder: t("select_payment_method"),
      },
      {
        name: "to_pay_currency_id",
        label: t("to_pay_currency"),
        type: "select",
        required: false,
        colSize: 3,
        sourceKey: "currency",
        optionValue: "id",
        optionLabel: "name",
        placeholder: t("select_currency"),
      },
      {
        name: "to_pay_exchange_rate",
        label: t("to_pay_exchange_rate"),
        type: "number",
        required: false,
        colSize: 4,
        placeholder: "0.0000",
        validationType: "number",
      },
      {
        name: "to_pay_no_date_situation",
        label: t("to_pay_no_date_situation"),
        type: "text",
        required: false,
        colSize: 4,
        placeholder: t("to_pay_no_date_situation_placeholder"),
      },
      {
        name: "to_pay_specify",
        label: t("to_pay_specify"),
        type: "text",
        required: false,
        colSize: 4,
        placeholder: t("to_pay_specify_placeholder"),
      },

      {
        name: "section_compenso_pago",
        type: "custom",
        colSize: 12,
        render: () => (
          <div className="border-top pt-3 mt-4">
            <h6 className="fw-bold text-warning mb-2">
              <i className="bi bi-arrow-left-right me-2"></i>
              {t("compensation_payment_section")}
            </h6>
            <p className="text-muted small mb-3">
              {t("compensation_payment_description")}
            </p>
          </div>
        ),
      },
      {
        name: "compensation_payment_method_id",
        label: t("compensation_payment_method"),
        type: "select",
        required: false,
        colSize: 4,
        sourceKey: "paymentMethod",
        optionValue: "id",
        optionLabel: "name",
        placeholder: t("select_payment_method"),
      },
      {
        name: "compensation_date",
        label: t("compensation_date"),
        type: "date",
        required: false,
        colSize: 4,
      },
      {
        name: "compensation_specify",
        label: t("compensation_specify"),
        type: "text",
        required: false,
        colSize: 4,
        placeholder: t("compensation_specify_placeholder"),
      },
      {
        name: "compensation_reason",
        label: t("compensation_reason"),
        type: "textarea",
        required: false,
        colSize: 6,
        placeholder: t("compensation_reason_placeholder"),
        rows: 3,
      },
      {
        name: "compensation_merchandise_provision",
        label: t("compensation_merchandise_provision"),
        type: "textarea",
        required: false,
        colSize: 6,
        placeholder: t("compensation_merchandise_provision_placeholder"),
        rows: 3,
      },

      {
        name: "section_incrementables",
        type: "custom",
        colSize: 12,
        render: () => (
          <div className="border-top pt-3 mt-4">
            <h6 className="fw-bold text-success mb-2">
              <i className="bi bi-arrow-up-circle me-2"></i>
              {t("incrementables_section")}
            </h6>
            <p className="text-muted small mb-3">
              <i className="bi bi-info-circle me-1"></i>
              {t("incrementables_description")}
            </p>
          </div>
        ),
      },
      {
        name: "freight_amount",
        label: t("freight_amount"),
        type: "number",
        required: false,
        colSize: 3,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-truck",
				helpText: t("freight_help"),
      },
      {
        name: "insurance_amount",
        label: t("insurance_amount"),
        type: "number",
        required: false,
        colSize: 3,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-shield-check",
      },
      {
        name: "packing_amount",
        label: t("packing_amount"),
        type: "number",
        required: false,
        colSize: 3,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-box-seam",
      },
      {
        name: "other_incremental_amount",
        label: t("other_incremental_amount"),
        type: "number",
        required: false,
        colSize: 3,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-plus-circle",
      },

      {
        name: "section_decrementables",
        type: "custom",
        colSize: 12,
        render: () => (
          <div className="border-top pt-3 mt-4">
            <h6 className="fw-bold text-danger mb-2">
              <i className="bi bi-arrow-down-circle me-2"></i>
              {t("decrementables_section")}
            </h6>
            <p className="text-muted small mb-3">
              <i className="bi bi-info-circle me-1"></i>
              {t("decrementables_description")}
            </p>
          </div>
        ),
      },
      {
        name: "freight_deductible",
        label: t("freight_deductible"),
        type: "number",
        required: false,
        colSize: 3,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-truck",
      },
      {
        name: "insurance_deductible",
        label: t("insurance_deductible"),
        type: "number",
        required: false,
        colSize: 3,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-shield-check",
      },
      {
        name: "loading_deductible",
        label: t("loading_deductible"),
        type: "number",
        required: false,
        colSize: 2,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-box-arrow-in-down",
      },
      {
        name: "unloading_deductible",
        label: t("unloading_deductible"),
        type: "number",
        required: false,
        colSize: 2,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-box-arrow-up",
      },
      {
        name: "other_deductible",
        label: t("other_deductible"),
        type: "number",
        required: false,
        colSize: 2,
        placeholder: "0.00",
        readOnly: true,
        icon: "bi-dash-circle",
      },

      {
        name: "info_section",
        type: "custom",
        colSize: 12,
        render: () => (
          <div className="card bg-light border-0 mt-4">
            <div className="card-body p-3">
              <h6 className="fw-bold mb-2">
                <i className="bi bi-info-circle me-2"></i>
                {t("important_information")}
              </h6>
              <ul className="mb-0" style={{ fontSize: 13 }}>
                <li>{t("info_reference_data")}</li>
                <li>{t("info_required_sections")}</li>
                <li className="text-success mt-1">
                  <strong>{t("info_incrementables_reference")}</strong>
                </li>
                <li className="text-danger">
                  <strong>{t("info_decrementables_reference")}</strong>
                </li>
              </ul>
            </div>
          </div>
        ),
      },

      { 
        name: "status_id", 
        type: "hidden", 
        forceSend: true,
        customValue: 1,
      },
    ],
    [t]
  );

	const handleBeforeSubmit = async (formData) => {
		onSubmitSuccess(formData);
		return false;
	};

  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-body p-4">
        {/* Header */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
          <div className="d-flex flex-column">
            <h5 className="fw-bold mb-1">
              <i className="bi bi-file-earmark-text me-2"></i>
              {t("value_manifestation")}
            </h5>
            <span className="text-muted" style={{ fontSize: 13 }}>
              {t("value_manifestation_subtitle")}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary br-10 d-flex align-items-center gap-2"
            disabled={!initialData || loading}
            onClick={onReset}
          >
            <i className="bi bi-arrow-counterclockwise"></i>
            {t("reset")}
          </button>
        </div>

        {/* Formulario */}
        {loading ? (
          <div className="d-flex align-items-center gap-2">
            <div className="spinner-border spinner-border-sm" role="status" />
            <span className="text-muted">{t("loading")}</span>
          </div>
        ) : operationId && initialData ? (
					<DynamicSmartForm
            key={`value-manifestation-${operationId}-${formRenderKey}`}
            mode="card"
            formMode="create"
            title=""
            fields={fields}
            initialData={initialData}
            sharedSelectEndpoint={SELECTS_ENDPOINT}
            endpointSave="/operations/value-manifestation/temp"
            beforeSubmit={handleBeforeSubmit}
            method="post"
            submitMode="all"
            sectionName={null}
            permissions={{}}
            cardClass="p-0"
            scrollY={false}
            hideSaveIf={() => true}
            customFooterButtons={({ formData, loading, isPending }) => {
							
							return (
								<button
									type="submit"
									className="btn btn-primary btn-lg d-flex align-items-center gap-2"
									disabled={loading || isPending}
								>
									{loading ? (
										<>
											<i className="bi bi-arrow-repeat spinner"></i>
											{t("processing")}
										</>
									) : isPending ? (
										<>
											<i className="bi bi-exclamation-circle"></i>
											{t("pending_data")} {/* Muestra si hay validación pendiente */}
										</>
									) : (
										<>
											<i className="bi bi-cart-plus"></i>
											{isEditing ? t("update_in_cart") : t("add_to_cart")}
										</>
									)}
								</button>
							);
						}}
          />        ) : (
          <div className="alert alert-warning br-10 mb-0">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {t("no_operation_loaded")}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManifestationValueForm;