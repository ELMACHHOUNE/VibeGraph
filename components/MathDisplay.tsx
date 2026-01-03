import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathDisplayProps {
  formula: string;
}

const MathDisplay: React.FC<MathDisplayProps> = ({ formula }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && formula) {
      try {
        katex.render(formula, containerRef.current, {
          throwOnError: false,
          displayMode: true,
          output: 'html' // Use HTML output for better accessibility/compatibility
        });
      } catch (e) {
        console.error('KaTeX error:', e);
        containerRef.current.innerText = formula;
      }
    } else if (containerRef.current) {
        containerRef.current.innerText = "No estimation available.";
    }
  }, [formula]);

  return (
    <div className="w-full p-4 bg-slate-900 border border-slate-700 rounded-lg flex flex-col justify-center items-center min-h-[100px]">
       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 self-start w-full border-b border-slate-800 pb-1">Performance / Complexity Model</span>
       <div ref={containerRef} className="text-emerald-400 text-lg" />
    </div>
  );
};

export default MathDisplay;
