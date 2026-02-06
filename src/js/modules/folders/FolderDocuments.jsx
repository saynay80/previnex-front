import { useEffect, useMemo, useState } from 'react';
import apiService from '@/services/apiService';
import pdfImg from '/src/assets/img/pdf.png';
import fileImg from '/src/assets/img/file.png';
import UploadDocumentModal from './UploadDocumentModal';

function FolderDocuments({ organizationId, folderId, formatDate, onBack, folderName }) {
  const [loading, setLoading] = useState(false);
  const [docs, setDocs] = useState([]);
  const [error, setError] = useState('');

  const endpoint = useMemo(() => `/organization/${organizationId}/folder/${folderId}/documents`, [folderId]);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const fetchDocs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiService.get(endpoint);

      if (res?.status === false) {
        setError(res?.message || 'No se pudo cargar los documentos');
        setDocs([]);
        return;
      }

      setDocs(res?.data || []);
    } catch (e) {
      setError(e?.message || 'No se pudo cargar los documentos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!folderId) return;
    fetchDocs();
  }, [folderId]);

  const iconFor = (ext) => (String(ext || '').toLowerCase() === 'pdf' ? pdfImg : fileImg);

  const openPreview = async (doc) => {
    if (!doc?.preview_uri) return;

    const res = await apiService.getBlob(doc.preview_uri, {
      accept: 'application/octet-stream',
    });

    if (!res?.ok) return;

    const url = URL.createObjectURL(res.data);
    window.open(url, '_blank', 'noopener,noreferrer');

    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const downloadFile = async (doc) => {
    if (!doc?.download_uri) return;

    const res = await apiService.getBlob(doc.download_uri, {
      accept: 'application/octet-stream',
    });

    if (!res?.ok) return;

    const blobUrl = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = doc?.filename || 'archivo';
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(blobUrl);
  };

  /**
   * Subir archivo
   */
  const onUpload = () => {
    setUploadError('');
    setSelectedFile(null);
    setShowUploadModal(true);
  };

  const closeUploadModal = () => {
    if (uploading) return;
    setShowUploadModal(false);
  };

  const handleFilesSelected = (files) => {
    const f = Array.isArray(files) && files.length ? files[0] : null;
    setSelectedFile(f);
  };

  const submitUpload = async () => {
    if (!selectedFile) {
      setUploadError('Selecciona un archivo primero.');
      return;
    }

    setUploading(true);
    setUploadError('');

    try {
      const form = new FormData();
      form.append('file', selectedFile);

      const uploadEndpoint = `/organization/${organizationId}/folder/${folderId}/upload`;

      const res = await apiService.postMultipart(uploadEndpoint, form);

      if (res?.status === false) {
        setError(res?.message || 'No se pudo cargar los documentos');
        setDocs([]);
        return;
      }

      const rows = Array.isArray(res?.data) ? res.data : [];

      rows.sort((a, b) => {
        const da = new Date(a?.created_at || 0).getTime();
        const db = new Date(b?.created_at || 0).getTime();
        return db - da;
      });

      setDocs(rows);

      setShowUploadModal(false);
      setSelectedFile(null);

      await fetchDocs();
    } catch (e) {
      console.log(e);
      setUploadError(e?.message || 'No se pudo subir el archivo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-3 justify-content-center">
          <button className="btn btn-secondary " onClick={onBack} type="button" title="Atrás">
            <i className="bi bi-arrow-left" />
          </button>
          <h4 className="m-0 fw-bold">{folderName}</h4>
        </div>

        <div className="d-flex gap-2">
          <button className="btn btn-primary text-white" onClick={onUpload} type="button" title="Subir archivo">
            <i className="bi bi-cloud-arrow-up" />
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={fetchDocs}
            type="button"
            disabled={loading}
            title="Recargar">
            <i className="bi bi-arrow-clockwise" />
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {loading && <div className="text-muted">Cargando documentos...</div>}

      {!loading && docs?.length === 0 && <div className="text-muted">No hay documentos en esta carpeta.</div>}

      {!loading && docs?.length > 0 && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '14px',
          }}>
          {docs.map((d) => (
            <div key={d.id} className="border rounded p-3 d-flex flex-column bg-white" style={{ minHeight: 160 }}>
              <div className="d-flex align-items-start justify-content-between">
                <img src={iconFor(d.extension)} alt="" style={{ width: 52, height: 52, objectFit: 'contain' }} />

                <div className="d-flex gap-2">
                  {d.preview_uri && (
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => openPreview(d)}
                      type="button"
                      title="Preview">
                      <i className="bi bi-eye" />
                    </button>
                  )}

                  {d.download_uri && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => downloadFile(d)}
                      type="button"
                      title="Descargar">
                      <i className="bi bi-download" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3">
                <div className="fw-semibold text-truncate" title={d.filename || d.name}>
                  {d.filename || d.name}
                </div>
                <div className="text-muted small">{formatDate(d.created_at)}</div>
              </div>

              <div className="mt-auto pt-2 text-muted small">{(d.extension || '').toUpperCase()}</div>
            </div>
          ))}
        </div>
      )}

      {showUploadModal && (
        <UploadDocumentModal
          show={showUploadModal}
          folderName={folderName}
          uploading={uploading}
          selectedFile={selectedFile}
          uploadError={uploadError}
          onClose={closeUploadModal}
          onFilesSelected={handleFilesSelected}
          onSubmit={submitUpload}
        />
      )}
    </div>
  );
}

export default FolderDocuments;
