import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import TypeOfPersonColumns from './TypeOfPersonColumns';
import TypeOfPersonModals from './TypeOfPersonModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from './Examples.json';

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('type_of_person', languageId);
const t = (key) => titles[key] || key;

const TypeOfPersonPage = () => {
    const tableEndpoint = '/type_of_person';

    return (
        <Section sectionName="type_of_person_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={TypeOfPersonColumns}
                    createFormFields={TypeOfPersonModals.createFormFields}
                    createEndpoint={TypeOfPersonModals.createEndpoint}
                    editFormFields={TypeOfPersonModals.editFormFields}
                    editEndpoint={TypeOfPersonModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
                    excelUploadEnabled={true}
                    excelUpload={{
                        bulkCreateEndpoint: TypeOfPersonModals.layoutEndpoint,
                        jsonExample: Examples
                    }}
                    modalSize="modal-lg"

                />
            )}
        </Section>
    );
};

export default TypeOfPersonPage;
