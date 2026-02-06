import React, { useMemo, useState } from 'react';
import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import SuppliersColumns from './SuppliersColumns';
import SuppliersModals from './SuppliersModals';
import Section from '@/components/security/Section';
import Modal from '@/components/shared/Modal';
import DynamicEditForm from '@/components/forms/DynamicEditForm';
import SweetAlert from '@/components/sweet/SweetAlert';
import apiService from '@/services/apiService';
import Button from '@/components/shared/Button';
import ChangeStatusButton from '@/components/status/ChangeStatusButton';
import ExcelUploadModal from '@/utils/ExcelUploadModal';
import { generateExcelTemplate } from '@/utils/excelTemplate';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('suppliers', languageId);
const t = (key) => titles[key] || key;


const ExpandButton = ({ row, onClick }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const handleClick = (e) => {
    setIsExpanded(!isExpanded);
    onClick(e);
  };
  return (
    <Button
      label=""
      onClick={handleClick}
      className="btn-primary rounded-pill d-flex align-items-center justify-content-center br-5 w-auto btn-sm"
      icon={<i className={`bi ${isExpanded ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>}
    />
  );
};

const TableActions = ({ row, onEdit, onStatusChange }) => (
  <div className="d-flex gap-2 justify-content-center">
    <Button
      label=""
      onClick={() => onEdit(row)}
      className="btn-warning d-flex align-items-center gap-2"
      icon={<i className="bi bi-pencil-square" />}
    />
    <ChangeStatusButton
      id={row.id}
      status={{ id: row.status_id }}
      endpoint="/suppliers"
      onStatusChanged={onStatusChange}
    />
  </div>
);

const ToolbarActions = ({ onCreate, onUpload, onDownload }) => (
  <div className="d-flex gap-2">
    <Button label="Agregar" onClick={onCreate} className="btn-primary d-flex align-items-center gap-2 br-10" icon={<i className="bi bi-plus-circle" />} />
    <Button label="" onClick={onUpload} className="btn-outline-primary d-flex align-items-center gap-2 br-10" icon={<i className="bi bi-upload" />} />
    <Button label="" onClick={onDownload} className="btn-outline-secondary d-flex align-items-center gap-2 br-10" icon={<i className="bi bi-filetype-xlsx" />} />
  </div>
);

const SuppliersPage = () => {
  const tableEndpoint = '/suppliers';
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [modalState, setModalState] = useState({ show: false, mode: 'create', data: {}, saving: false });
  const [showExcelModal, setShowExcelModal] = useState(false);

  const triggerExpand = (e) => {
    const btn = e.target.closest('tr')?.querySelector('td:first-child button');
    btn?.click();
  };

  const openModal = (mode, data = {}) => {
    const fields = mode === 'create' ? SuppliersModals.createFormFields : SuppliersModals.editFormFields;
    const initialData = { ...data };
    if (mode === 'create') {
      fields.forEach(f => initialData[f.name] = f.customValue ?? "");
    } else {
      fields.forEach(f => { if (initialData[f.name] == null) initialData[f.name] = ""; });
    }
    setModalState({ show: true, mode, data: initialData, saving: false });
  };

  const handleSave = async () => {
    if (modalState.saving) return;
    setModalState(prev => ({ ...prev, saving: true }));
    
    try {
      const isCreate = modalState.mode === 'create';
      const endpoint = isCreate ? SuppliersModals.createEndpoint : `${SuppliersModals.editEndpoint}/${modalState.data.id}`;
      const response = await apiService[isCreate ? 'post' : 'put'](endpoint, modalState.data);

      if (!response.status) {
        throw new Error(response.message || "Error al guardar");
      }

      const isWarning = response.message?.includes("69B");
      SweetAlert(isWarning ? "warning" : "success", {
        title: isCreate ? "Creado" : "Actualizado",
        text: response.message || "",
      });
      
      setModalState(prev => ({ ...prev, show: false }));
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      SweetAlert("error", { title: "Error", text: error.message || "Error inesperado" });
    } finally {
      setModalState(prev => ({ ...prev, saving: false }));
    }
  };

  const columns = useMemo(() => {
    const cols = SuppliersColumns.filter(c => c.accessor !== 'actions');
    
    cols.splice(0, 0, {
      Header: 'Detalles 69B',
      accessor: 'details_69b_trigger',
      Cell: ({ row }) => row.taxpayer69b ? <ExpandButton row={row} onClick={triggerExpand} /> : null
    });

    const hiddenFields = [
      { h: 'RFC (69B)', a: 'tax_id' }, { h: 'Oficio Global SAT', a: 'sat_global_official_number' },
      { h: 'Fecha Oficio SAT', a: 'sat_global_official_date' }, { h: 'No. Presunción', a: 'presumption_number' },
      { h: 'Fecha Presunción', a: 'presumption_date' }, { h: 'Estatus 69B', a: 'taxpayer_69b_status_id' }
    ];
    hiddenFields.forEach(f => cols.push({
      Header: f.h, accessor: `taxpayer69b.${f.a}`, hidden: true,
      Cell: ({ row }) => row.taxpayer69b?.[f.a] || '-'
    }));

    cols.push({
      Header: 'Acciones', accessor: 'custom_actions',
      Cell: ({ row }) => <TableActions row={row} onEdit={(r) => openModal('edit', r)} onStatusChange={() => setRefreshTrigger(p => p + 1)} />
    });

    return cols;
  }, []);

  return (
    <Section sectionName="sup_main">
      {({ sectionName, permissions }) => (
        <div className="suppliers-page-table">
          <style>{`.suppliers-page-table table th:first-child, .suppliers-page-table table td:first-child:not([colspan]) { display: none !important; }`}</style>
          <DynamicCrudPage
            title={t('title')} endpoint={tableEndpoint} columns={columns}
            createFormFields={null} createEndpoint={null} editFormFields={null} editEndpoint={null}
            sectionName={sectionName} permissions={permissions} modalSize="modal-lg" refresh={refreshTrigger}
            customActionButton={() => (
              <ToolbarActions 
                onCreate={() => openModal('create')} 
                onUpload={() => setShowExcelModal(true)} 
                onDownload={() => generateExcelTemplate(SuppliersModals.createFormFields, 'suppliers', 'layout_suppliers.xlsx', Examples)} 
              />
            )}
            excelUpload={{ bulkCreateEndpoint: tableEndpoint + '/layout', jsonExample: Examples }}
          />
          
          {modalState.show && (
            <Modal
              title={modalState.mode === 'create' ? "Agregar" : (t('edit') || "Editar")}
              size="modal-lg" onClose={() => !modalState.saving && setModalState(p => ({ ...p, show: false }))}
              onSave={handleSave} hideSaveButton={true} closeOnOutsideClick={!modalState.saving}
              customButtons={[{
                label: modalState.saving ? "Guardando..." : "Guardar", type: "submit",
                className: `btn-success d-flex align-items-center ${modalState.saving ? "disabled" : ""}`,
                icon: <i className={`bi ${modalState.saving ? "bi-arrow-repeat spinner" : "bi-save"}`}></i>,
                disabled: modalState.saving, onClick: handleSave
              }]}
            >
              <DynamicEditForm
                formMode={modalState.mode}
                fields={modalState.mode === 'create' ? SuppliersModals.createFormFields : SuppliersModals.editFormFields}
                data={modalState.data}
                onChange={(n, v) => setModalState(p => ({ ...p, data: { ...p.data, [n]: v } }))}
                disabled={modalState.saving}
              />
            </Modal>
          )}

          {showExcelModal && (
            <Modal title={t('title')} size="modal-lg" onClose={() => setShowExcelModal(false)} onSave={null}>
              <ExcelUploadModal
                moduleKey="suppliers" fields={SuppliersModals.createFormFields} createEndpoint={tableEndpoint + '/layout'}
                onImported={() => setRefreshTrigger(p => p + 1)} onClose={() => setShowExcelModal(false)} jsonExample={Examples}
              />
            </Modal>
          )}
        </div>
      )}
    </Section>
  );
};

export default SuppliersPage;