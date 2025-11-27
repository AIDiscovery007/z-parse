
import React, { useEffect, useRef } from 'react';

interface Props {
  data: string;
}

export const RawDataDisplay: React.FC<Props> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [data]);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#0d1117]">
      {/* Terminal Header */}
      <div className="flex-none flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-900/50">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3" />
          </svg>
          <span className="text-xs font-mono font-bold text-gray-400 tracking-wider">KERNEL_LOG</span>
        </div>
        <div className="flex gap-1.5 opacity-50">
           <div className="w-2 h-2 rounded-full bg-gray-600"></div>
           <div className="w-2 h-2 rounded-full bg-gray-600"></div>
        </div>
      </div>

      {/* Terminal Body */}
      <div 
        ref={containerRef}
        className="flex-1 p-4 overflow-y-auto font-mono text-[10px] sm:text-xs leading-tight text-emerald-500/90 selection:bg-emerald-500/30 selection:text-white custom-scrollbar scroll-smooth"
      >
        <div className="opacity-50 mb-2 border-b border-dashed border-gray-800 pb-2">
           &gt; Initializing output stream...<br/>
           &gt; Awaiting tokens from upstream...
        </div>
        
        <span className="whitespace-pre-wrap break-all">{data}</span>
        
        <span className="inline-block w-1.5 h-3 ml-0.5 bg-emerald-500 animate-pulse align-middle shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
      </div>

      {/* Terminal Footer */}
      <div className="flex-none p-2 border-t border-gray-800 bg-gray-900/50 text-[9px] text-gray-600 font-mono flex justify-between">
        <span>UTF-8 / JSON</span>
        <span>{data.length} BYTES RECEIVED</span>
      </div>
    </div>
  );
};
