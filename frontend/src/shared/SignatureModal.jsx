import React, { useEffect, useRef, useState } from 'react';
import './SignatureModal.css';

export default function SignatureModal({ title = 'Electronic Signature', subtitle = 'Add your signature to the agreement', onClose, onSave, role = 'admin' }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [uploadedSignature, setUploadedSignature] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;

    const ctx = canvas.getContext('2d');
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#111827';
  }, []);

  const getPosition = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clientY = event.touches ? event.touches[0].clientY : event.clientY;

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (event) => {
    if (uploadedSignature) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPosition(event);

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setIsDrawing(true);
  };

  const draw = (event) => {
    if (!isDrawing || uploadedSignature) return;

    event.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPosition(event);

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    setUploadedSignature('');

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setUploadedSignature(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const saveSignature = () => {
    if (uploadedSignature) {
      onSave(uploadedSignature);
      return;
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const signature = canvas.toDataURL('image/png');
      onSave(signature);
    }
  };

  return (
    <div className="shared-signature-backdrop" onClick={onClose}>
      <div className="shared-signature-modal" onClick={(e) => e.stopPropagation()}>
        <div className="shared-signature-head">
          <div>
            <p>{title}</p>
            <h2>{subtitle}</h2>
          </div>

          <button type="button" className="shared-signature-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="shared-signature-upload-row">
          <label className="shared-signature-upload-btn">
            Upload Signature
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              style={{ display: 'none' }}
            />
          </label>

          <span>or draw your signature below</span>
        </div>

        <div className="shared-signature-pad">
          {uploadedSignature ? (
            <img src={uploadedSignature} alt="Electronic signature" />
          ) : (
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          )}
        </div>

        <div className="shared-signature-actions">
          <button type="button" className="shared-signature-btn-light" onClick={clearSignature}>
            Clear
          </button>

          <button type="button" className="shared-signature-btn-light" onClick={onClose}>
            Cancel
          </button>

          <button type="button" className="shared-signature-btn-save" onClick={saveSignature}>
            Save Signature & Complete
          </button>
        </div>
      </div>
    </div>
  );
}
