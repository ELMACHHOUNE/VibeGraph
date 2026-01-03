import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

interface MermaidDiagramProps {
  code: string;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  fontFamily: 'ui-sans-serif, system-ui, sans-serif',
  themeVariables: {
    darkMode: true,
    background: '#0f172a',
    primaryColor: '#3b82f6',
    secondaryColor: '#64748b',
    tertiaryColor: '#1e293b',
    primaryTextColor: '#f8fafc',
    secondaryTextColor: '#cbd5e1',
    lineColor: '#94a3b8',
  }
});

const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ code }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [scale, setScale] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!code) return;
      
      try {
        setError(null);
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(id, code);
        setSvgContent(svg);
      } catch (err) {
        console.error('Mermaid render error:', err);
        setError('Invalid Mermaid Syntax');
        // Keep the old diagram if valid, or clear?
        // Let's show the error state.
      }
    };

    renderDiagram();
  }, [code]);

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-2 bg-slate-800 border-b border-slate-700">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Live Architecture</span>
        <div className="flex space-x-1">
          <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))} className="p-1 hover:text-white text-slate-400"><ZoomOut size={14} /></button>
          <button onClick={() => setScale(1)} className="p-1 hover:text-white text-slate-400"><RefreshCw size={14} /></button>
          <button onClick={() => setScale(s => Math.min(2, s + 0.1))} className="p-1 hover:text-white text-slate-400"><ZoomIn size={14} /></button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-4 flex items-center justify-center relative bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
        {error ? (
          <div className="text-red-400 text-sm p-4 border border-red-900 bg-red-900/20 rounded">
            {error}
            <pre className="mt-2 text-xs text-slate-500 overflow-x-auto">{code}</pre>
          </div>
        ) : (
          <div 
            ref={containerRef}
            className="transition-transform duration-200 origin-center"
            style={{ transform: `scale(${scale})` }}
            dangerouslySetInnerHTML={{ __html: svgContent }} 
          />
        )}
      </div>
    </div>
  );
};

export default MermaidDiagram;
