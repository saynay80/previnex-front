import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import OperationStatusColumns from './OperationStatusColumns';
import OperationStatusModals from './OperationStatusModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('operation_status', languageId);
const t = (key) => titles[key] || key;

const OperationStatusPage = () => {
    const tableEndpoint = '/operation-status';

    return (
        <Section sectionName="operation_status_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={OperationStatusColumns}
                    createFormFields={OperationStatusModals.createFormFields}
                    createEndpoint={OperationStatusModals.createEndpoint}
                    editFormFields={OperationStatusModals.editFormFields}
                    editEndpoint={OperationStatusModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUploadEnabled={true}
                    excelUpload={{
                        moduleKey: "operation_status",
                        bulkCreateEndpoint: OperationStatusModals.layoutEndpoint,
                        jsonExample: Examples
                    }}
                    modalSize="modal-lg"

                />
            )}
        </Section>
    );
};

export default OperationStatusPage;
