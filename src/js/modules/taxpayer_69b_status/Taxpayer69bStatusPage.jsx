import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import Taxpayer69bStatusColumns from './Taxpayer69bStatusColumns';
import Taxpayer69bStatusModals from './Taxpayer69bStatusModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('taxpayer_69b_status', languageId);
const t = (key) => titles[key] || key;

const Taxpayer69bStatusPage = () => {
    const tableEndpoint = '/taxpayer-69b-statuses';

    return (
        <Section sectionName="taxpayer_69b_statuses_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={Taxpayer69bStatusColumns}
                    createFormFields={Taxpayer69bStatusModals.createFormFields}
                    createEndpoint={Taxpayer69bStatusModals.createEndpoint}
                    editFormFields={Taxpayer69bStatusModals.editFormFields}
                    editEndpoint={Taxpayer69bStatusModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUpload={{
                        bulkCreateEndpoint: tableEndpoint + '/layout',
                        jsonExample: Examples
                    }}
                    modalSize="modal-md"
                />
            )}
        </Section>
    );
};

export default Taxpayer69bStatusPage;