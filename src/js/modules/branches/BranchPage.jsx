import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import BranchColumns from './BranchColumns';
import BranchModals from './BranchModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('branch', languageId);
const t = (key) => titles[key] || key;

const BranchPage = () => {
    const tableEndpoint = '/branches';

    return (
        <Section sectionName="branches_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={BranchColumns}
                    createFormFields={BranchModals.createFormFields}
                    createEndpoint={BranchModals.createEndpoint}
                    editFormFields={BranchModals.editFormFields}
                    editEndpoint={BranchModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUploadEnabled={true}
                    excelUpload={{
                        bulkCreateEndpoint: BranchModals.layoutEndpoint,
                        jsonExample: Examples
                    }}
                    modalSize="modal-xl"
                />
            )}
        </Section>
    );
};

export default BranchPage;
