import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ManifestationValueForm from "./components/ManifestationValueForm";
import ManifestationValueCart from "./components/ManifestationValueCart";
import apiService from "@/services/apiService";
import SweetAlert from "@/components/sweet/SweetAlert";
import { showLoader, hideLoader } from "@/components/global/globalLoader";
import Button from "@/components/shared/Button";
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Swal from 'sweetalert2';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('value_manifestation', languageId);
const t = (key) => titles[key] || key;

const ManifestationValuePage = ({ permissions }) => {
  const navigate = useNavigate();

  const [operationId, setOperationId] = useState(null);
  const [pedimento, setPedimento] = useState(null);
  const [reference, setReference] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState(null);
  const [formRenderKey, setFormRenderKey] = useState(0);
  
  const [selectsCache, setSelectsCache] = useState(null);
  
  const [cart, setCart] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [saving, setSaving] = useState(false);

  const [savedManifestations, setSavedManifestations] = useState([]);

  useEffect(() => {
    const redirectParam = localStorage.getItem("redirectParam");
    
    if (redirectParam) {
      try {
        const params = JSON.parse(redirectParam);
        
        setOperationId(params.operation_id);
        setPedimento(params.pedimento);
        setReference(params.reference);
      } catch (error) {
        console.error('Error parseando redirectParam:', error);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const loadSelects = useCallback(async () => {
    try {
      const response = await apiService.get('/operations/value-manifestation/selects');
      const selectsData = response?.data?.data || response?.data;
      
      if (selectsData) {
        setSelectsCache(selectsData);
      }
    } catch (error) {
      console.error('❌ Error al cargar selects:', error);
    }
  }, []);

  useEffect(() => {
    loadSelects();
  }, [loadSelects]);

  const loadData = useCallback(async () => {
    if (!operationId) {
      return;
    }

    setLoading(true);
    showLoader();

    try {
      const response = await apiService.get(`/operations/value-manifestation/data/${operationId}`);
      
      const responseData = response?.data?.data || response?.data;
      
      
      if (responseData && responseData.operation_id) {
        setInitialData(responseData);
      } else {
        console.error('❌ responseData no tiene operation_id');
      }

      await loadSavedManifestations();

    } catch (error) {
      console.error("❌ Error al cargar datos:", error);
      await SweetAlert("error", {
        text: t("error_loading_data"),
      });
    } finally {
      setLoading(false);
      hideLoader();
    }
  }, [operationId]);

  const loadSavedManifestations = useCallback(async () => {
    if (!operationId) return;

    try {
      const response = await apiService.get(`/operations/value-manifestation/list/${operationId}`);

      const manifestationsData = response?.data?.data || response?.data;
      
      if (Array.isArray(manifestationsData) && manifestationsData.length > 0) {
        setSavedManifestations(manifestationsData);
      } else {
        setSavedManifestations([]);
      }
    } catch (error) {
      console.error("❌ Error al cargar manifestaciones guardadas:", error);
      setSavedManifestations([]);
    }
  }, [operationId]);

  useEffect(() => {
    if (operationId) {
      loadData();
    }
  }, [operationId, loadData]);

  const handleAddToCart = useCallback((formData) => {

    if (!selectsCache) {
      console.error('❌ Selects no cargados aún');
      SweetAlert("warning", {
        text: t("please_wait_loading"),
        timer: 2000,
      });
      return;
    }

    const valuationMethodObj = selectsCache.valuationMethod?.find(
      opt => opt.id?.toString() === formData.valuation_method_id?.toString()
    );
    
    const figureTypeObj = selectsCache.figureType?.find(
      opt => opt.id?.toString() === formData.figure_type_id?.toString()
    );
    
    const currencyObj = selectsCache.currency?.find(
      opt => opt.id?.toString() === formData.paid_currency_id?.toString()
    );

    const newItem = {
      ...formData,
      valuation_method_name: valuationMethodObj?.name || 'No especificado',
      figure_type_label: figureTypeObj?.label || 'No especificado',
      paid_currency_code: currencyObj?.code || 'USD',
    };


    if (editingIndex !== null) {
      const updatedCart = [...cart];
      updatedCart[editingIndex] = newItem;
      setCart(updatedCart);
      setEditingIndex(null);
      SweetAlert("success", {
        text: t("manifestation_updated_in_cart"),
      });
    } else {
      setCart([...cart, newItem]);
      SweetAlert("success", {
        text: t("manifestation_added_to_cart"),
      });
    }

    handleResetForm();
  }, [cart, editingIndex, selectsCache]);

  const handleEditFromCart = useCallback((index) => {
    const item = cart[index];
    
    const normalizedItem = {
      ...item,
      paid_date: item.paid_date ? item.paid_date.split('T')[0].slice(0, 10) : '',
      to_pay_date: item.to_pay_date ? item.to_pay_date.split('T')[0].slice(0, 10) : '',
      compensation_date: item.compensation_date ? item.compensation_date.split('T')[0].slice(0, 10) : '',
      
      paid_total: item.paid_total?.toString() || '',
      paid_exchange_rate: item.paid_exchange_rate?.toString() || '',
      to_pay_total: item.to_pay_total?.toString() || '',
      to_pay_exchange_rate: item.to_pay_exchange_rate?.toString() || '',
      
      figure_type_id: item.figure_type_id?.toString() || '',
      valuation_method_id: item.valuation_method_id?.toString() || '',
      paid_payment_method_id: item.paid_payment_method_id?.toString() || '',
      paid_currency_id: item.paid_currency_id?.toString() || '',
      to_pay_payment_method_id: item.to_pay_payment_method_id?.toString() || '',
      to_pay_currency_id: item.to_pay_currency_id?.toString() || '',
      compensation_payment_method_id: item.compensation_payment_method_id?.toString() || '',
      
      has_relationship: !!item.has_relationship,
    };
    
    
    setInitialData(normalizedItem);
    setEditingIndex(index);
    setFormRenderKey(prev => prev + 1);
    
    SweetAlert("info", {
      text: t("editing_manifestation"),
      timer: 1500,
      showConfirmButton: false,
    });
  }, [cart]);

  const handleDeleteFromCart = useCallback(async (index) => {
    const result = await SweetAlert("warning", {
      title: t("confirm_delete"),
      text: t("confirm_delete_manifestation"),
      showCancelButton: true,
      confirmButtonText: t("yes_delete"),
      cancelButtonText: t("cancel"),
    });

    if (result.isConfirmed) {
      const updatedCart = cart.filter((_, i) => i !== index);
      setCart(updatedCart);
      
      if (editingIndex === index) {
        setEditingIndex(null);
        handleResetForm();
      }

      SweetAlert("success", {
        text: t("manifestation_removed"),
        timer: 1500,
        showConfirmButton: false,
      });
    }
  }, [cart, editingIndex]);

  const handleSaveAll = useCallback(async () => {
    if (cart.length === 0) {
      await Swal.fire({
        icon: "warning",
        text: t("cart_empty"),
      });
      return;
    }

    const result = await Swal.fire({
      icon: "question",
      title: t("confirm_save"),
      text: t("confirm_save_all_manifestations").replace("{count}", cart.length),
      showCancelButton: true,
      confirmButtonText: t("yes_save"),
      cancelButtonText: t("cancel"),
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    showLoader();

    try {

      const response = await apiService.post('/operations/value-manifestation/save-bulk', {
        operation_id: operationId,
        manifestations: cart,
      });

      if (response?.data?.status === true || response?.status === 200) {
        await Swal.fire({
          icon: "success",
          text: t("manifestations_saved_successfully"),
          timer: 2000,
          showConfirmButton: false,
        });
        
        setCart([]);
        setEditingIndex(null);
        
        await loadSavedManifestations();
        handleResetForm();
      } else {
        throw new Error(response?.data?.message || 'Error desconocido');
      }
    } catch (error) {
      console.error("❌ Error guardando manifestaciones:", error);
      console.error("❌ Error response:", error.response);
      
      const errorMessage = error.response?.data?.message || error.message || t("error_saving_manifestations");
      
      await Swal.fire({
        icon: "error",
        title: t("error"),
        text: errorMessage,
      });
    } finally {
      setSaving(false);
      hideLoader();
    }
  }, [cart, operationId, loadSavedManifestations]);

  const handleResetForm = useCallback(async () => {
    if (!operationId) return;

    try {
      const response = await apiService.get(`/operations/value-manifestation/data/${operationId}`);
      
      const responseData = response?.data?.data || response?.data;
      
      if (responseData && responseData.operation_id) {
        setInitialData(responseData);
        setEditingIndex(null);
        setFormRenderKey(prev => prev + 1);
      }
    } catch (error) {
      console.error("❌ Error al resetear formulario:", error);
    }
  }, [operationId]);

  const handleFullReset = useCallback(() => {
    loadData();
    setEditingIndex(null);
    setFormRenderKey(prev => prev + 1);
  }, [loadData]);

  const handleBack = () => {
    navigate('/m-files');
  };
const handleGenerateXML = useCallback(async () => {
  if (savedManifestations.length === 0) {
    await Swal.fire({
      icon: "warning",
      text: t("no_saved_manifestations"),
    });
    return;
  }

  try {
    showLoader();
    
    // Generar el XML
    const response = await apiService.get(
      `/operations/value-manifestation/generate-xml/${operationId}`
    );

    const data = response?.data?.data || response?.data;

    if (data && data.content) {
      // Decodificar base64
      const xmlContent = atob(data.content);
      
      // Crear blob
      const blob = new Blob([xmlContent], { type: 'application/xml' });
      
      // Crear link de descarga
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = data.filename;
      document.body.appendChild(link);
      link.click();
      
      // Limpiar
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      await Swal.fire({
        icon: "success",
        title: t("success"),
        text: t("xml_generated_successfully"),
        timer: 2000,
        showConfirmButton: false,
      });
    }
  } catch (error) {
    console.error("❌ Error generando XML:", error);
    
    const errorMessage = error.response?.data?.message 
      || error.message 
      || t("error_generating_xml");
    
    await Swal.fire({
      icon: "error",
      title: t("error"),
      text: errorMessage,
    });
  } finally {
    hideLoader();
  }
}, [savedManifestations, operationId, t]);

  return (
    <div className="container-fluid py-4">
      <div className="row mb-3">
        <div className="col-12">
          <div className="d-flex align-items-center gap-3">
            <Button
              type="button"
              className="btn btn-outline-secondary d-flex align-items-center gap-2"
              label={t("back_to_operations")}
              icon={<i className="bi bi-arrow-left" />}
              onClick={handleBack}
              disabled={loading || saving}
            />
            
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <a href="/operations">{t("operations")}</a>
                </li>
                {pedimento && (
                  <li className="breadcrumb-item">
                    {t("pedimento")}: <strong>{pedimento}</strong>
                  </li>
                )}
                {reference && (
                  <li className="breadcrumb-item">
                    {t("reference")}: <strong>{reference}</strong>
                  </li>
                )}
                <li className="breadcrumb-item active" aria-current="page">
                  {t("value_manifestation")}
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      {savedManifestations.length > 0 && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-header bg-success text-white">
                <div className="d-flex align-items-center justify-content-between">
                  <h6 className="fw-bold mb-0">
                    <i className="bi bi-check-circle me-2"></i>
                    {t("saved_manifestations")}
                  </h6>
                  <button
                    type="button"
                    className="btn btn-light btn-sm"
                    onClick={handleGenerateXML}
                  >
                    <i className="bi bi-file-earmark-code me-2"></i>
                    {t("generate_xml")}
                  </button>
                </div>
              </div>
              <div className="card-body">
                <ManifestationValueCart
                  t={t}
                  items={savedManifestations}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  readOnly={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <ManifestationValueForm
            t={t}
            operationId={operationId}
            loading={loading}
            initialData={initialData}
            formRenderKey={formRenderKey}
            onReset={handleFullReset}
            onSubmitSuccess={handleAddToCart}
            sectionName="value_manifestation"
            permissions={permissions}
            isEditing={editingIndex !== null}
          />
        </div>

        <div className="col-lg-5">
          <div className="sticky-top" style={{ top: '20px' }}>
            <ManifestationValueCart
              t={t}
              items={cart}
              onEdit={handleEditFromCart}
              onDelete={handleDeleteFromCart}
            />

            {cart.length > 0 && (
              <div className="mt-3">
                <button
                  type="button"
                  className="btn btn-primary btn-lg w-100 br-10 d-flex align-items-center justify-content-center gap-2"
                  onClick={handleSaveAll}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" />
                      <span>{t("saving")}...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-save"></i>
                      <span>{t("save_all_manifestations")} ({cart.length})</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManifestationValuePage;