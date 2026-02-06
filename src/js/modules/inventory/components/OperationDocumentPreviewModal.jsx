import Modal from "@/components/shared/Modal.jsx";

const OperationDocumentPreviewModal = ({ open, onClose, url, title }) => {
  if (!open || !url) return null;

  return (
    <Modal
      id="op-doc-preview"
      title={title}
      onClose={onClose}
      onSave={onClose}
      size="modal-xl"
    >
      <div className="ratio ratio-16x9">
        <iframe src={url} title={title} style={{ border: "none" }} />
      </div>
    </Modal>
  );
};

export default OperationDocumentPreviewModal;
