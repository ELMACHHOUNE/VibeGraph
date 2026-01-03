import React, { useEffect, useState } from 'react';
import katex from 'katex';

interface MathDisplayProps {
  formula: string;
}

const MathDisplay: React.FC<MathDisplayProps> = ({ formula }) => {
  const [html, setHtml] = useState<string>('');
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    if (!formula) {
      setHtml('');
      setError(false);
      return;
    }

    try {
      // renderToString is safer in React and avoids the strict quirks mode check 
      // that katex.render enforces on the document.
      const renderedHtml = katex.renderToString(formula, {
        throwOnError: false,
        displayMode: true,
        output: 'html',
        strict: false
      });
      setHtml(renderedHtml);
      setError(false);
    } catch (e) {
      console.error('KaTeX error:', e);
      setError(true);
    }
  }, [formula]);

  return (
    <div className="w-full p-4 bg-slate-900 border border-slate-700 rounded-lg flex flex-col justify-center items-center min-h-[100px]">
       <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 self-start w-full border-b border-slate-800 pb-1">Performance / Complexity Model</span>
       {error ? (
         <div className="text-emerald-400 text-lg font-mono break-all">{formula}</div>
       ) : (
         <div 
            className="text-emerald-400 text-lg" 
            dangerouslySetInnerHTML={{ __html: html || '<span class="text-slate-600 text-sm">No estimation available.</span>' }} 
         />
       )}
    </div>
  );
};

export default MathDisplay;