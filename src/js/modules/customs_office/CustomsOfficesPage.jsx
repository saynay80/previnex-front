import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import CustomsOfficesColumns from './CustomsOfficesColumns';
import CustomsOfficesModals from './CustomsOfficesModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('customs_office', languageId);
const t = (key) => titles[key] || key;

const CustomsOfficesPage = () => {
    const tableEndpoint = '/customs-offices';

    return (
        <Section sectionName="customs_offices_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={CustomsOfficesColumns}
                    createFormFields={CustomsOfficesModals.createFormFields}
                    createEndpoint={CustomsOfficesModals.createEndpoint}
                    editFormFields={CustomsOfficesModals.editFormFields}
                    editEndpoint={CustomsOfficesModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUpload={{
                        bulkCreateEndpoint: tableEndpoint + '/layouts',
                        jsonExample: Examples
                    }}
                    modalSize="modal-lg"
                />
            )}
        </Section>
    );
};

export default CustomsOfficesPage;
