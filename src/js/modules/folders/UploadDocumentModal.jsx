import Modal from '@/components/shared/Modal';
import Dropzone from '@/components/shared/Dropzone';

function UploadDocumentModal({
  show,
  folderName,
  uploading,
  selectedFile,
  uploadError,
  onClose,
  onFilesSelected,
  onSubmit,
}) {
  if (!show) return null;

  return (
    <Modal
      id="upload_document_modal"
      title={`Subir archivo a: ${folderName || ''}`}
      onClose={onClose}
      hideSaveButton
      customButtons={[
        {
          label: uploading ? 'Subiendo...' : 'Subir',
          className: 'btn-success d-flex align-items-center',
          icon: <i className="bi bi-cloud-arrow-up" />,
          disabled: uploading || !selectedFile,
          onClick: onSubmit,
        },
      ]}>
      {uploadError && <div className="alert alert-danger py-2">{uploadError}</div>}

      <Dropzone maxFiles={1} onFilesSelected={onFilesSelected} />

      <div className="text-muted small mt-2">
        {selectedFile ? `Archivo seleccionado: ${selectedFile.name}` : 'Selecciona 1 archivo.'}
      </div>
    </Modal>
  );
}

export default UploadDocumentModal;
