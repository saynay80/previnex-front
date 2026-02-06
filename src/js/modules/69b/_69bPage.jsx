import React, { useState } from 'react';
import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import _69bColumns from './_69bColumns';
import _69bModals from './_69bModals';
import _69bSatImportModal from './_69bImportModal'; // NUEVO
import _69bVerifyModal from './_69bVerifyModal';
import Section from '@/components/security/Section';
import Button from '@/components/shared/Button'; // NUEVO
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('69b', languageId);
const t = (key) => titles[key] || key;

const _69bPage = () => {
  const tableEndpoint = '/69b';
  const [showSatImportModal, setShowSatImportModal] = useState(false);
  const [refresh, setRefresh] = useState(0);



  const renderCustomActions = () => (
    <>
      <_69bVerifyModal />
      <Button
        label="Importar SAT"
        onClick={() => setShowSatImportModal(true)}
        className="btn-success d-flex align-items-center gap-2 br-10"
        icon={<i className="bi bi-file-earmark-arrow-up" />}
        type="button"
      />
    </>
  );

  return (
    <Section sectionName="b69_main">
      {({ sectionName, permissions }) => (
        <>
          <DynamicCrudPage
            title={t('title')}
            endpoint={tableEndpoint}
            columns={_69bColumns}
            createFormFields={_69bModals.createFormFields}
            createEndpoint={_69bModals.createEndpoint}
            editFormFields={_69bModals.editFormFields}
            editEndpoint={_69bModals.editEndpoint}
            sectionName={sectionName}
            permissions={permissions}
            modalSize="modal-lg"
            refresh={refresh}
            keepOriginalActions={true}
            // excelUpload={excelConfig}
            customActionButton={renderCustomActions}
          />

          {/* Modal para importar archivo del SAT */}
          {showSatImportModal && (
            <_69bSatImportModal
              onClose={() => setShowSatImportModal(false)}
              onImported={() => {
                setShowSatImportModal(false);
                setRefresh(prev => prev + 1);
              }}
            />
          )}
        </>
      )}
    </Section>
  );
};

export default _69bPage;