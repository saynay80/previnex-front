import { useState } from "react";
import Button from "@/components/shared/Button";
import Card from "@/components/shared/Card";
import ExampleCreateCard from "./card/ExampleCreateCard";
import ExampleCard from "./card/ExampleCard";
import ExampleViewCard from "./card/ExampleViewCard";
import ExampleCreateModal from "./modals/ExampleCreateModal";
import ExampleModal from "./modals/ExampleModal";
import ExampleViewModal from "./modals/ExampleViewModal";

const ExamplePage = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [refresh, setRefresh] = useState(false);

  const handleSaved = () => {
    setShowCreateModal(false);
    setShowEditModal(false);
    setRefresh((prev) => !prev);
  };

  return (
    <div
      className="container-fluid py-4"
      style={{
        maxHeight: "calc(100vh - 120px)",
        overflowY: "auto",
      }}
    >
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4">
        <div>
          <h2 className="h4 mb-1">Ejemplos de interfaz</h2>
          <p className="text-muted mb-0">
            Zona de pruebas para crear, editar y visualizar registros de ejemplo.
          </p>
        </div>

        <div className="mt-3 mt-md-0 d-flex flex-wrap gap-2">
          <Button
            label="Nuevo"
            className="btn btn-primary d-flex align-items-center gap-2"
            icon={<i className="bi bi-plus-circle" />}
            onClick={() => setShowCreateModal(true)}
          />
          <Button
            label="Editar"
            className="btn btn-outline-secondary d-flex align-items-center gap-2"
            icon={<i className="bi bi-pencil-square" />}
            onClick={() => setShowEditModal(true)}
          />
          <Button
            label="Vista previa"
            className="btn btn-outline-secondary d-flex align-items-center gap-2"
            icon={<i className="bi bi-eye" />}
            onClick={() => setShowViewModal(true)}
          />
        </div>
      </div>

      <div className="row g-4 mb-3">
        <div className="col-12 col-lg-4">
          <ExampleCreateCard key={`create-${refresh}`} onSaved={handleSaved} />
        </div>

        <div className="col-12 col-lg-4">
          <ExampleCard key={`edit-${refresh}`} onSaved={handleSaved} />
        </div>

        <div className="col-12 col-lg-4">
          <ExampleViewCard key={`view-${refresh}`} />
        </div>
      </div>

      <div className="row g-4 mb-3">
        <div className="col-12 col-xl-6">
          <Card
            title="Backend: Cómo crear un módulo CRUD con DynamicCrudPage"
            useBackground={true}
            className="p-3 h-100"
          >
            <div className="small">
              <h5 className="mb-3">1. Rutas y endpoints API</h5>
              <ol className="mb-3">
                <li className="mb-1">
                  Definir el prefijo en <code>routes/api.php</code>, por ejemplo:
                  <br />
                  <code>Route::prefix('customs-agents')...</code>
                </li>
                <li className="mb-1">
                  Implementar los endpoints estándar:
                  <ul className="mb-1">
                    <li>
                      <code>POST /customs-agents</code> para listado con búsqueda y
                      paginación.
                    </li>
                    <li>
                      <code>POST /customs-agents/create</code> para crear registros.
                    </li>
                    <li>
                      <code>PUT /customs-agents/update/&#123;id&#125;</code> para
                      actualizar.
                    </li>
                    <li>
                      <code>PUT /customs-agents/delete/&#123;id&#125;</code> para baja
                      lógica.
                    </li>
                    <li>
                      <code>GET /customs-agents/active</code> para combos de registros
                      activos.
                    </li>
                    <li>
                      <code>POST /customs-agents/layouts</code> para carga masiva desde
                      Excel.
                    </li>
                  </ul>
                </li>
              </ol>

              <h5 className="mb-3">2. Controlador del módulo</h5>
              <ol className="mb-3">
                <li className="mb-1">
                  Crear el controlador (por ejemplo{" "}
                  <code>CustomsAgentController</code>) usando{" "}
                  <code>ApiResponseTrait</code>.
                </li>
                <li className="mb-1">
                  Inyectar servicios reutilizables como{" "}
                  <code>SearchAndPaginateService</code> y{" "}
                  <code>ChangesStatusRepository</code> para evitar duplicar lógica.
                </li>
                <li>
                  Implementar métodos <code>index</code>, <code>store</code>,{" "}
                  <code>update</code>, <code>changeStatus</code>,{" "}
                  <code>activeRecords</code> y <code>layouts</code> para Excel.
                </li>
              </ol>

              <h5 className="mb-3">3. Form Requests de validación</h5>
              <ol className="mb-0">
                <li className="mb-1">
                  Crear <code>StoreCustomsAgentRequest</code> y{" "}
                  <code>UpdateCustomsAgentRequest</code> con reglas alineadas al
                  frontend.
                </li>
                <li className="mb-1">
                  Para carga masiva, crear un{" "}
                  <code>BulkStoreCustomsAgentRequest</code> con reglas tipo{" "}
                  <code>*.campo</code> para validar cada fila del Excel.
                </li>
                <li>
                  Reutilizar los mismos mensajes de validación que usas en el módulo
                  de formularios para mantener consistencia.
                </li>
              </ol>
            </div>
          </Card>
        </div>

        <div className="col-12 col-xl-6">
          <Card
            title="Frontend: DynamicCrudPage, traducciones y layouts"
            useBackground={true}
            className="p-3 h-100"
          >
            <div className="small">
              <h5 className="mb-3">1. Traducciones del módulo</h5>
              <ol className="mb-3">
                <li className="mb-1">
                  Crear <code>resources/i18n/modules/customs_agents.json</code>.
                </li>
                <li className="mb-1">
                  Definir al menos:
                  <ul className="mb-1">
                    <li><code>title</code> del módulo.</li>
                    <li>Objeto <code>headers</code> para las columnas de la tabla.</li>
                    <li>Objeto <code>labels</code> para las etiquetas de los formularios.</li>
                  </ul>
                </li>
                <li>
                  Cargar el JSON desde React usando{" "}
                  <code>useModuleTranslations</code> y{" "}
                  <code>loadModuleJson('customs_agents', languageId, ...)</code>.
                </li>
              </ol>

              <h5 className="mb-3">2. Columnas de la tabla</h5>
              <ol className="mb-3">
                <li className="mb-1">
                  Crear <code>CustomsAgentsColumns.js</code> con un arreglo de columnas.
                </li>
                <li className="mb-1">
                  Cada columna debe tener al menos <code>Header</code> y{" "}
                  <code>accessor</code>.
                </li>
                <li className="mb-1">
                  Para acciones especiales se usa <code>actionType</code>:
                  <ul className="mb-1">
                    <li>
                      <code>actionType: 'statusBadge'</code> para mostrar el estatus
                      como badge.
                    </li>
                    <li>
                      <code>actionType: 'actions'</code> con{" "}
                      <code>actions: ['edit','delete']</code> para botones de acción.
                    </li>
                  </ul>
                </li>
                <li>
                  Los textos de <code>Header</code> se obtienen de traducciones usando{" "}
                  <code>loadModuleJson</code>.
                </li>
              </ol>

              <h5 className="mb-3">3. Formularios de creación y edición</h5>
              <ol className="mb-3">
                <li className="mb-1">
                  Crear <code>CustomsAgentsModals.js</code> con{" "}
                  <code>createFormFields</code> y <code>editFormFields</code>.
                </li>
                <li className="mb-1">
                  Cada campo debe incluir al menos:
                  <ul className="mb-1">
                    <li><code>label</code>, <code>name</code>, <code>id</code>, <code>type</code>.</li>
                    <li><code>required</code>, <code>validationType</code>, <code>colSize</code>, <code>maxLength</code>.</li>
                  </ul>
                </li>
                <li className="mb-1">
                  Para selects que consumen catálogos se usa{" "}
                  <code>type: 'select'</code> con <code>endpoint</code> o{" "}
                  <code>sourceKey</code>.
                </li>
                <li>
                  Campos ocultos como el estatus usan <code>type: 'hidden'</code> y{" "}
                  <code>customValue</code> para el valor por defecto.
                </li>
              </ol>

              <h5 className="mb-3">4. Página principal con DynamicCrudPage</h5>
              <ol className="mb-3">
                <li className="mb-1">
                  Crear <code>CustomsAgentsPage.jsx</code> que envuelva el contenido en{" "}
                  <code>Section</code> para respetar permisos.
                </li>
                <li className="mb-1">
                  Dentro de <code>Section</code>, renderizar{" "}
                  <code>DynamicCrudPage</code> con:
                  <ul className="mb-1">
                    <li><code>title</code> desde traducciones.</li>
                    <li><code>endpoint</code> para el listado, por ejemplo <code>"/customs-agents"</code>.</li>
                    <li><code>columns</code> con <code>CustomsAgentsColumns</code>.</li>
                    <li>Formularios desde <code>CustomsAgentsModals</code>.</li>
                    <li><code>sectionName</code> y <code>permissions</code> desde <code>Section</code>.</li>
                  </ul>
                </li>
                <li>
                  Definir <code>modalSize</code> según el tamaño, por ejemplo{" "}
                  <code>"modal-xl"</code> para formularios amplios.
                </li>
              </ol>

              <h5 className="mb-0">5. Carga masiva por Excel (layouts)</h5>
              <ol className="mb-0">
                <li className="mb-1">
                  Configurar en <code>DynamicCrudPage</code> la prop{" "}
                  <code>excelUpload</code> con:
                  <ul className="mb-1">
                    <li>
                      <code>bulkCreateEndpoint: "/customs-agents/layouts"</code>.
                    </li>
                    <li>
                      <code>jsonExample</code> apuntando a un archivo{" "}
                      <code>Examples.json</code> con registros de ejemplo.
                    </li>
                  </ul>
                </li>
                <li className="mb-1">
                  El backend debe recibir un arreglo de objetos JSON con los campos
                  del módulo (por ejemplo{" "}
                  <code>name</code>, <code>last_name</code>,{" "}
                  <code>second_last_name</code>, <code>tax_id</code>,{" "}
                  <code>patent</code>, <code>fiscal_address</code>,{" "}
                  <code>agency_name</code>, <code>agency_tax_id</code>,{" "}
                  <code>status_id</code>).
                </li>
                <li>
                  El método <code>layouts</code> se encarga de validar y crear o
                  actualizar registros usando el mismo modelo.
                </li>
              </ol>
            </div>
          </Card>
        </div>
      </div>

      {showCreateModal && (
        <ExampleCreateModal
          onClose={() => setShowCreateModal(false)}
          onSaved={handleSaved}
        />
      )}
      {showEditModal && (
        <ExampleModal
          onClose={() => setShowEditModal(false)}
          onSaved={handleSaved}
        />
      )}
      {showViewModal && (
        <ExampleViewModal onClose={() => setShowViewModal(false)} />
      )}
    </div>
  );
};

export default ExamplePage;
