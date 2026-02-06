import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import CustomersColumns from './CustomersColumns';
import CustomersModals from './CustomersModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('customers', languageId);
const t = (key) => titles[key] || key;

const CustomersPage = () => {
    const tableEndpoint = '/customers';

    return (
        <Section sectionName="customers_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={CustomersColumns}
                    createFormFields={CustomersModals.createFormFields}
                    createEndpoint={CustomersModals.createEndpoint}
                    editFormFields={CustomersModals.editFormFields}
                    editEndpoint={CustomersModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUploadEnabled={true}
                    excelUpload={{
                        bulkCreateEndpoint: CustomersModals.layoutEndpoint,
                        jsonExample: Examples
                    }}
                    modalSize="modal-lg"

                />
            )}
        </Section>
    );
};

export default CustomersPage;
