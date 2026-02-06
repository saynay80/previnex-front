import React, { useState, useRef } from 'react';
import QRCode from 'react-qr-code';
import Barcode from 'react-barcode';
import Modal from '@/components/shared/Modal';
import Button from '@/components/shared/Button';

const QRCodeGenerator = ({
                           qr = true,
                           bar = false,
                           qrData = '',
                           barData = '',
                           rowData = null,
                           buttonLabel = "QR",
                           buttonClassName = "btn-outline-primary",
                           buttonIcon = "bi-qr-code",
                           modalTitle = "Generador de Códigos",
                           size = "sm"
                         }) => {
  const [showModal, setShowModal] = useState(false);
  const [mode, setMode] = useState(qr ? 'qr' : 'barcode');
  const qrRef = useRef(null);

  // Fallbacks
  const safeQRData = qrData || (rowData?.id ? `ID: ${rowData.id}` : 'default-data');
  const safeBarData = barData || (rowData?.id ? `ID-${rowData.id}` : 'default-bar');

  const downloadAsPNG = () => {
    if (!qrRef.current) return;

    const svg = qrRef.current.querySelector('svg');
    if (!svg) return;

    try {
      const serializer = new XMLSerializer();
      const svgData = serializer.serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const pngData = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = pngData;
        link.download = `${mode}-${mode === 'qr' ? safeQRData : safeBarData}.png`;
        link.click();
      };

      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    } catch (error) {
      console.error('Error al descargar PNG:', error);
    }
  };

  const getButtonSizeClass = () => {
    switch(size) {
      case 'sm': return 'btn-sm';
      case 'lg': return 'btn-lg';
      default: return '';
    }
  };

  return (
      <>
        <button
            onClick={() => setShowModal(true)}
            className={`btn ${getButtonSizeClass()} ${buttonClassName} btn-modal d-flex align-items-center justify-content-center`}
            style={{
              minWidth: '40px',
              minHeight: '32px',
              padding: '0.25rem 0.5rem',
            }}
            title="Generar código QR"
        >
          <i className={`bi ${buttonIcon}`}></i>
          {buttonLabel && <span className="ms-1">{buttonLabel}</span>}
        </button>

        {showModal && (
            <Modal
                title={modalTitle}
                size="modal-md"
                onClose={() => setShowModal(false)}
                onSave={null}
                hideFooter={true}
            >
              <div className="text-center">
                {(qr && bar) && (
                    <div className="btn-group mb-4" role="group">
                        <button
                            type="button"
                            className={`btn ${mode === 'qr' ? 'btn-toggle-active' : 'btn-toggle-inactive'}`}
                            onClick={() => setMode('qr')}
                        >
                            <i className="bi bi-qr-code"></i> Código QR
                        </button>
                        <button
                            type="button"
                            className={`btn ${mode === 'barcode' ? 'btn-toggle-active' : 'btn-toggle-inactive'}`}
                            onClick={() => setMode('barcode')}
                        >
                            <i className="bi bi-upc-scan"></i> Código de Barras
                        </button>
                    </div>
                )}

                  <div ref={qrRef} className="card mb-4 p-3">
                      <div className="card-body d-flex justify-content-center align-items-center">
                          {mode === 'qr' && (
                              <QRCode
                                  value={safeQRData}
                                  size={250}
                                  level="H"
                              />
                          )}
                          {mode === 'barcode' && (
                              <Barcode
                            value={safeBarData}
                            width={2}
                            height={80}
                            displayValue={true}
                        />
                    )}
                  </div>
                </div>


                {(mode === 'qr' ? safeQRData : safeBarData) !== 'default-data' && (
                    <div className="d-flex gap-2 justify-content-center">
                      <Button
                          label="Descargar PNG"
                          onClick={downloadAsPNG}
                          className="btn-success"
                          icon={<i className="bi bi-download" />}
                      />
                    </div>
                )}
              </div>
            </Modal>
        )}
      </>
  );
};

export default QRCodeGenerator;
