import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Pen, Upload, Trash2 } from 'lucide-react';

interface CanvasBoardProps {
  onCanvasUpdate: (dataUrl: string) => void;
}

const CanvasBoard: React.FC<CanvasBoardProps> = ({ onCanvasUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#ffffff');
  const [lineWidth, setLineWidth] = useState(2);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize canvas size
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a'; // slate-950 background
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, []);

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      const { x, y } = getCoordinates(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      const { x, y } = getCoordinates(e);
      ctx.lineTo(x, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      const canvas = canvasRef.current;
      if (canvas) {
        onCanvasUpdate(canvas.toDataURL('image/png'));
      }
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      onCanvasUpdate(canvas.toDataURL('image/png'));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = canvasRef.current;
          const ctx = canvas?.getContext('2d');
          if (canvas && ctx) {
            // Scale image to fit but keep aspect ratio
            const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
            const x = (canvas.width / 2) - (img.width / 2) * scale;
            const y = (canvas.height / 2) - (img.height / 2) * scale;
            ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
            onCanvasUpdate(canvas.toDataURL('image/png'));
          }
        };
        if (typeof event.target?.result === 'string') {
          img.src = event.target.result;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-2 bg-slate-800 border-b border-slate-700">
        <div className="flex space-x-2">
          <button 
            onClick={() => { setColor('#ffffff'); setLineWidth(2); }}
            className={`p-2 rounded hover:bg-slate-700 ${color === '#ffffff' ? 'bg-slate-700 text-blue-400' : 'text-slate-400'}`}
            title="Pen"
          >
            <Pen size={18} />
          </button>
          <button 
            onClick={() => { setColor('#0f172a'); setLineWidth(20); }}
            className={`p-2 rounded hover:bg-slate-700 ${color === '#0f172a' ? 'bg-slate-700 text-blue-400' : 'text-slate-400'}`}
            title="Eraser"
          >
            <Eraser size={18} />
          </button>
        </div>
        <div className="flex space-x-2">
           <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2 rounded text-slate-400 hover:bg-slate-700 hover:text-white transition"
            title="Upload Sketch"
          >
            <Upload size={18} />
          </button>
          <button 
            onClick={clearCanvas}
            className="p-2 rounded text-slate-400 hover:bg-red-900/50 hover:text-red-400 transition"
            title="Clear Canvas"
          >
            <Trash2 size={18} />
          </button>
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*"
          onChange={handleFileUpload}
        />
      </div>

      {/* Canvas Area */}
      <div className="flex-1 relative cursor-crosshair" ref={containerRef}>
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="block w-full h-full touch-none"
        />
        <div className="absolute bottom-2 right-2 pointer-events-none text-xs text-slate-500 select-none">
          Draw or Upload
        </div>
      </div>
    </div>
  );
};

export default CanvasBoard;
