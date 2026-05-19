import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, ImagePlus, PenLine } from 'lucide-react';

export default function AdminSignaturePad({
  onSign,
  height = 170,
  label = 'Admin signature',
  busy = false,
  existingSignature = ''
}) {
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const [mode, setMode] = useState('draw');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [uploadedSignature, setUploadedSignature] = useState('');
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (mode !== 'draw') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const setupCanvas = () => {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();

      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;

      const ctx = canvas.getContext('2d');
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1e3a2e';
    };

    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [mode]);

  const getPosition = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  };

  const startDrawing = (event) => {
    event.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { x, y } = getPosition(event);

    isDrawing.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (event) => {
    if (!isDrawing.current) return;
    event.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { x, y } = getPosition(event);

    ctx.lineTo(x, y);
    ctx.stroke();

    if (!hasDrawn) setHasDrawn(true);
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const confirmDrawnSignature = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn || busy) return;

    const output = document.createElement('canvas');
    output.width = canvas.width;
    output.height = canvas.height;

    const outputCtx = output.getContext('2d');
    outputCtx.fillStyle = '#ffffff';
    outputCtx.fillRect(0, 0, output.width, output.height);
    outputCtx.drawImage(canvas, 0, 0);

    await onSign(output.toDataURL('image/png'));
    clearSignature();
  };

  const handleSignatureUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please choose an image file.');
      setUploadedSignature('');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedSignature(reader.result);
      setUploadError('');
    };
    reader.onerror = () => {
      setUploadError('Could not read this image. Try another one.');
      setUploadedSignature('');
    };
    reader.readAsDataURL(file);
  };

  const confirmUploadedSignature = async () => {
    if (!uploadedSignature || busy) return;
    await onSign(uploadedSignature);
    setUploadedSignature('');
  };

  return (
    <div className="admin-signature-pad">
      <p className="admin-signature-label">{label}</p>

      {existingSignature ? (
        <div className="admin-signature-current">
          <span>Current signature</span>
          <img src={existingSignature} alt="Current admin signature" />
        </div>
      ) : null}

      <div className="admin-signature-tabs">
        <button
          type="button"
          className={mode === 'draw' ? 'active' : ''}
          onClick={() => setMode('draw')}
        >
          <PenLine size={15} /> Draw signature
        </button>
        <button
          type="button"
          className={mode === 'upload' ? 'active' : ''}
          onClick={() => setMode('upload')}
        >
          <ImagePlus size={15} /> Upload image
        </button>
      </div>

      {mode === 'draw' ? (
        <>
          <div className="admin-signature-canvas-wrap" style={{ height }}>
            <canvas
              ref={canvasRef}
              className="admin-signature-canvas"
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerLeave={stopDrawing}
              onPointerCancel={stopDrawing}
            />
          </div>

          <div className="admin-signature-actions">
            <button
              type="button"
              className="admin-btn-light admin-signature-small-btn"
              onClick={clearSignature}
              disabled={!hasDrawn || busy}
            >
              <Eraser size={15} /> Clear
            </button>

            <button
              type="button"
              className="admin-btn admin-signature-small-btn"
              onClick={confirmDrawnSignature}
              disabled={!hasDrawn || busy}
            >
              <Check size={15} /> {busy ? 'Saving...' : 'Save signature'}
            </button>
          </div>
        </>
      ) : (
        <div className="admin-signature-upload-box">
          <label className="admin-signature-upload-label">
            <ImagePlus size={20} />
            <span>Choose signature image</span>
            <small>PNG, JPG, JPEG, or WEBP</small>
            <input type="file" accept="image/*" onChange={handleSignatureUpload} />
          </label>

          {uploadError ? <p className="admin-signature-error">{uploadError}</p> : null}

          {uploadedSignature ? (
            <div className="admin-signature-upload-preview">
              <span>Preview</span>
              <img src={uploadedSignature} alt="Uploaded signature preview" />
            </div>
          ) : null}

          <div className="admin-signature-actions">
            <button
              type="button"
              className="admin-btn-light admin-signature-small-btn"
              onClick={() => setUploadedSignature('')}
              disabled={!uploadedSignature || busy}
            >
              <Eraser size={15} /> Clear
            </button>

            <button
              type="button"
              className="admin-btn admin-signature-small-btn"
              onClick={confirmUploadedSignature}
              disabled={!uploadedSignature || busy}
            >
              <Check size={15} /> {busy ? 'Saving...' : 'Save signature'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
