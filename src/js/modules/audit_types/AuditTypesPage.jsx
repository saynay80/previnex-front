import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import AuditTypesColumns from './AuditTypesColumns';
import AuditTypesModals from './AuditTypesModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('audit_types', languageId);
const t = (key) => titles[key] || key;

const AuditTypesPage = () => {
    const tableEndpoint = '/audit-types';

    return (
        <Section sectionName="audit_types_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={AuditTypesColumns}
                    createFormFields={AuditTypesModals.createFormFields}
                    createEndpoint={AuditTypesModals.createEndpoint}
                    editFormFields={AuditTypesModals.editFormFields}
                    editEndpoint={AuditTypesModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUpload={{
                        bulkCreateEndpoint: tableEndpoint + '/layout',
                        jsonExample: Examples
                    }}
                    modalSize="modal-lg"
                />
            )}
        </Section>
    );
};

export default AuditTypesPage;