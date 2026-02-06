import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import Consignee558Columns from './Consignee558Columns';
import Consignee558Modals from './Consignee558Modals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('consignee_558', languageId);
const t = (key) => titles[key] || key;

const Consignee558Page = () => {
    const tableEndpoint = '/consignees-558';

    return (
        <Section sectionName="consignee_558_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={Consignee558Columns}
                    createFormFields={Consignee558Modals.createFormFields}
                    createEndpoint={Consignee558Modals.createEndpoint}
                    editFormFields={Consignee558Modals.editFormFields}
                    editEndpoint={Consignee558Modals.editEndpoint}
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

export default Consignee558Page;
