'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Pen, Eraser, ChevronLeft, ChevronRight, RotateCcw, Save } from 'lucide-react';

// Use the locally served worker (copied to /public at build time)
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
}

const COLORS = ['#000000', '#1d4ed8', '#dc2626', '#16a34a', '#d97706'];

interface PDFAnnotatorProps {
  pdfFile: File;
  onSave: (annotatedFile: File) => Promise<void>;
  onCancel: () => void;
  isSaving: boolean;
}

export function PDFAnnotator({ pdfFile, onSave, onCancel, isSaving }: PDFAnnotatorProps) {
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const drawingsRef = useRef<Map<number, ImageData>>(new Map());
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [penColor, setPenColor] = useState('#000000');
  const [penSize, setPenSize] = useState(2);
  const [isExporting, setIsExporting] = useState(false);

  // Load PDF document
  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const arrayBuffer = await pdfFile.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setCurrentPage(1);
      } finally {
        setIsLoading(false);
      }
    };
    load();
    return () => {
      pdfDocRef.current?.destroy();
    };
  }, [pdfFile]);

  // Render the current page onto the PDF canvas, then restore drawings
  const renderPage = useCallback(async (pageNum: number) => {
    if (!pdfDocRef.current || !pdfCanvasRef.current || !drawCanvasRef.current) return;

    if (renderTaskRef.current) {
      renderTaskRef.current.cancel();
    }

    const page = await pdfDocRef.current.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.5 });

    const pdfCanvas = pdfCanvasRef.current;
    const drawCanvas = drawCanvasRef.current;

    pdfCanvas.width = viewport.width;
    pdfCanvas.height = viewport.height;
    drawCanvas.width = viewport.width;
    drawCanvas.height = viewport.height;

    const ctx = pdfCanvas.getContext('2d')!;
    const task = page.render({ canvas: pdfCanvas, canvasContext: ctx, viewport });
    renderTaskRef.current = task;

    try {
      await task.promise;
    } catch (e: any) {
      if (e?.name === 'RenderingCancelledException') return;
    }

    // Restore saved drawings for this page
    const drawCtx = drawCanvas.getContext('2d')!;
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    if (drawingsRef.current.has(pageNum)) {
      drawCtx.putImageData(drawingsRef.current.get(pageNum)!, 0, 0);
    }
  }, []);

  useEffect(() => {
    if (numPages > 0) renderPage(currentPage);
  }, [currentPage, numPages, renderPage]);

  // Snapshot the current drawing layer before changing pages
  const saveCurrentDrawings = useCallback(() => {
    if (!drawCanvasRef.current) return;
    const ctx = drawCanvasRef.current.getContext('2d')!;
    drawingsRef.current.set(
      currentPage,
      ctx.getImageData(0, 0, drawCanvasRef.current.width, drawCanvasRef.current.height)
    );
  }, [currentPage]);

  const goToPage = (page: number) => {
    saveCurrentDrawings();
    setCurrentPage(page);
  };

  // Pointer helpers
  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const source = 'touches' in e ? e.touches[0] : e;
    return {
      x: (source.clientX - rect.left) * scaleX,
      y: (source.clientY - rect.top) * scaleY,
    };
  };

  const applyToolStyle = (ctx: CanvasRenderingContext2D) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = penSize * 6;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = penColor;
      ctx.lineWidth = penSize;
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = drawCanvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const pos = getPos(e);
    isDrawingRef.current = true;
    applyToolStyle(ctx);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const canvas = drawCanvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const pos = getPos(e);
    applyToolStyle(ctx);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearCurrentPage = () => {
    if (!drawCanvasRef.current) return;
    const ctx = drawCanvasRef.current.getContext('2d')!;
    ctx.clearRect(0, 0, drawCanvasRef.current.width, drawCanvasRef.current.height);
    drawingsRef.current.delete(currentPage);
  };

  // Merge drawings into a new PDF and hand off to parent
  const handleSave = async () => {
    if (!pdfDocRef.current) return;
    setIsExporting(true);
    saveCurrentDrawings();

    try {
      const { PDFDocument } = await import('pdf-lib');
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      for (let i = 1; i <= numPages; i++) {
        if (!drawingsRef.current.has(i)) continue;

        // Re-render this page to a fresh canvas so we can composite
        const page = await pdfDocRef.current.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });

        const baseCanvas = document.createElement('canvas');
        baseCanvas.width = viewport.width;
        baseCanvas.height = viewport.height;
        const baseCtx = baseCanvas.getContext('2d')!;
        await page.render({ canvas: baseCanvas, canvasContext: baseCtx, viewport }).promise;

        // Draw annotations on top
        const annotCanvas = document.createElement('canvas');
        annotCanvas.width = viewport.width;
        annotCanvas.height = viewport.height;
        const annotCtx = annotCanvas.getContext('2d')!;
        annotCtx.putImageData(drawingsRef.current.get(i)!, 0, 0);
        baseCtx.drawImage(annotCanvas, 0, 0);

        // Embed merged image back into the PDF page
        const dataUrl = baseCanvas.toDataURL('image/png');
        const pngBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
        const pngImage = await pdfDoc.embedPng(pngBytes);

        const pdfPage = pdfDoc.getPage(i - 1);
        const { width, height } = pdfPage.getSize();
        pdfPage.drawImage(pngImage, { x: 0, y: 0, width, height });
      }

      const pdfBytes = await pdfDoc.save() as Uint8Array<ArrayBuffer>;
      const file = new File([pdfBytes], 'completed-requirements-form.pdf', {
        type: 'application/pdf',
      });
      await onSave(file);
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 gap-3">
        <Spinner className="h-6 w-6" />
        <span className="text-sm text-neutral-600">Loading document...</span>
      </div>
    );
  }

  const busy = isExporting || isSaving;

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* ── Toolbar ─────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap px-3 py-2 bg-neutral-50 border rounded-lg shrink-0">
        <div className="flex gap-1">
          <Button
            size="sm"
            variant={tool === 'pen' ? 'default' : 'outline'}
            onClick={() => setTool('pen')}
          >
            <Pen className="h-3.5 w-3.5 mr-1" /> Pen
          </Button>
          <Button
            size="sm"
            variant={tool === 'eraser' ? 'default' : 'outline'}
            onClick={() => setTool('eraser')}
          >
            <Eraser className="h-3.5 w-3.5 mr-1" /> Eraser
          </Button>
        </div>

        {tool === 'pen' && (
          <div className="flex items-center gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                title={c}
                className="w-5 h-5 rounded-full border-2 transition-transform"
                style={{
                  backgroundColor: c,
                  borderColor: penColor === c ? '#6366f1' : 'transparent',
                  transform: penColor === c ? 'scale(1.3)' : 'scale(1)',
                }}
                onClick={() => setPenColor(c)}
              />
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <input
            type="range"
            min={1}
            max={10}
            value={penSize}
            onChange={(e) => setPenSize(Number(e.target.value))}
            className="w-20 accent-indigo-500"
            title="Brush size"
          />
          <Button
            size="sm"
            variant="ghost"
            onClick={clearCurrentPage}
            title="Clear annotations on this page"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* ── Page navigation — always visible above the canvas ── */}
      {numPages > 1 && (
        <div className="flex items-center justify-center gap-3 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1 || busy}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium text-neutral-700 tabular-nums min-w-[60px] text-center">
            Page {currentPage} / {numPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === numPages || busy}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* ── Canvas area ─────────────────────────────────── */}
      <div
        className="relative border rounded-lg overflow-auto bg-neutral-200 select-none flex-1 min-h-0"
      >
        <div className="relative inline-block min-w-full">
          <canvas ref={pdfCanvasRef} className="block max-w-full" />
          <canvas
            ref={drawCanvasRef}
            className="absolute top-0 left-0 w-full h-full"
            style={{
              cursor: tool === 'eraser' ? 'cell' : 'crosshair',
              touchAction: 'none',
            }}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
        </div>
      </div>

      {/* ── Action buttons ──────────────────────────────── */}
      <div className="flex justify-end gap-2 shrink-0 pt-1 border-t">
        <Button variant="outline" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={busy}>
          {busy ? (
            <>
              <Spinner className="mr-2 h-4 w-4" />
              Saving…
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save & Upload
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
