import { useEffect, useState } from 'react';
import apiService from '@/services/apiService';
import folderImg from '/src/assets/img/folder.png';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('es-MX', { year: 'numeric', month: 'short', day: '2-digit' }).format(d);
}

function Folders({ organizationId, onOpenFolder }) {
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFolders = async () => {
    setLoading(true);
    setError('');

    const res = await apiService.get(`/folders/organization/${organizationId}/active`);

    if (res?.status === false) {
      setError(res?.message || 'No se pudieron cargar las carpetas.');
      setFolders([]);
      setLoading(false);
      return;
    }

    const data = Array.isArray(res) ? res : (res?.data ?? res ?? []);
    setFolders(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => {
    fetchFolders();
  }, []);

  return (
    <div className="container-fluid py-3">
      <div className="d-flex align-items-center justify-content-end mb-3">
        <button className="btn btn-outline-primary" onClick={fetchFolders} disabled={loading} title="Recargar">
          <i className="bi bi-arrow-clockwise" />
        </button>
      </div>

      {loading && <div className="py-4 text-center text-muted">Cargando carpetas...</div>}

      {!loading && error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && folders.length === 0 && (
        <div className="py-4 text-center text-muted">No hay carpetas disponibles.</div>
      )}

      {!loading && !error && folders.length > 0 && (
        <div
          className="d-grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 16,
          }}>
          {folders.map((f) => {
            const dateToShow = f.created_at || f.updated_at;

            return (
              <button
                key={f.id}
                type="button"
                className="btn p-0 text-start"
                style={{ border: 'none', background: 'transparent' }}
                onClick={() => onOpenFolder?.(f)}>
                <div className="card h-100" style={{ borderRadius: 12, overflow: 'hidden' }}>
                  <div className="card-body d-flex flex-column align-items-center">
                    <img src={folderImg} alt="Folder" style={{ width: 72, height: 72, objectFit: 'contain' }} />
                    <div className="mt-2 fw-semibold text-center">{f.name}</div>
                    <div className="text-muted small text-center mt-1">{formatDate(dateToShow)}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Folders;
