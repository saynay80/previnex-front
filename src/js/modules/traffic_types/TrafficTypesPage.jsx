import DynamicCrudPage from '@/modules/crud/DynamicCrudPage';
import TrafficTypesColumns from './TrafficTypesColumns';
import TrafficTypesModals from './TrafficTypesModals';
import Section from '@/components/security/Section';
import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';
import Examples from "./Examples.json";

const languageId = await useModuleTranslations();
const titles = await loadModuleJson('traffic_type', languageId);
const t = (key) => titles[key] || key;

const TrafficTypesPage = () => {
    const tableEndpoint = '/traffic-types';

    return (
        <Section sectionName="traffic_type_main">
            {({ sectionName, permissions }) => (
                <DynamicCrudPage
                    title={t('title')}
                    endpoint={tableEndpoint}
                    columns={TrafficTypesColumns}
                    createFormFields={TrafficTypesModals.createFormFields}
                    createEndpoint={TrafficTypesModals.createEndpoint}
                    editFormFields={TrafficTypesModals.editFormFields}
                    editEndpoint={TrafficTypesModals.editEndpoint}
                    sectionName={sectionName}
                    permissions={permissions}
										excelUpload={{
											bulkCreateEndpoint: tableEndpoint+"/layouts",
											jsonExample: Examples
										}}
                    modalSize="modal-lg"
                />
            )}
        </Section>
    );
};

export default TrafficTypesPage;
