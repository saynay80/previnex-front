import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import IncotermsColumns from './IncotermsColumns';
import IncotermsModals from './IncotermsModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('incoterms', languageId);
const t = (key) => titles[key] || key;

const IncotermsPage = () => {
    const tableEndpoint = '/incoterms';

    return (
        <Section sectionName="incoterms_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={IncotermsColumns}
                    createFormFields={IncotermsModals.createFormFields}
                    createEndpoint={IncotermsModals.createEndpoint}
                    editFormFields={IncotermsModals.editFormFields}
                    editEndpoint={IncotermsModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUploadEnabled={true}
                    excelUpload={{
                        bulkCreateEndpoint: IncotermsModals.layoutEndpoint,
                        jsonExample: Examples
                    }}
                    modalSize="modal-lg"

                />
            )}
        </Section>
    );
};

export default IncotermsPage;
