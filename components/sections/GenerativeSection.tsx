
import React, { useState, useEffect, useRef } from 'react';
import { UniversalSection } from '../../types';
import { useComponentCompiler } from '../../hooks/useComponentCompiler';

interface Props {
  section: Partial<UniversalSection>;
  delayIndex: number;
  isStreaming?: boolean;
  isLast?: boolean;
}

export const GenerativeSection: React.FC<Props> = ({ section, delayIndex, isStreaming = false, isLast = false }) => {
  // Logic: We are "building" if the global stream is active AND this is the last section (meaning it's the one receiving tokens).
  // Once the stream moves to the next section (isLast becomes false) OR streaming stops (isStreaming becomes false), we switch to compile mode.
  const isBuilding = isStreaming && isLast;

  // We only pass the code to the compiler when we are NOT building (or if we are not last, meaning this block is finished).
  // This prevents syntax errors and flickering while the AI is typing.
  const codeToCompile = isBuilding ? undefined : section.componentCode;
  
  const { Component, error, isCompiling } = useComponentCompiler(codeToCompile);
  const [showSource, setShowSource] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the terminal output
  useEffect(() => {
    if (isBuilding && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [section.componentCode, isBuilding]);

  // Determine which view to show.
  // We show the Terminal if:
  // 1. We are currently building (streaming).
  // 2. OR we are finished streaming but the compiler hasn't finished yet (Component is null) and there's no error.
  const showTerminal = isBuilding || (!Component && !error);

  if (showTerminal) {
    return (
      <div 
        className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards mb-12"
        style={{ animationDelay: `${delayIndex * 150}ms` }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-400 flex items-center gap-3">
            <span className="animate-spin text-indigo-500">⚙️</span>
            <span>Generating UI...</span>
          </h3>
          <span className="text-xs font-mono text-indigo-400 uppercase tracking-widest animate-pulse border border-indigo-500/30 px-2 py-1 rounded bg-indigo-500/10">
            Writing Code
          </span>
        </div>

        {/* Construction Mode: The Terminal */}
        <div className="bg-[#0d1117] border border-gray-800 rounded-xl overflow-hidden shadow-2xl relative group">
          
          {/* Mac-style Window Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
            </div>
            <div className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">
              {section.title ? `builder_process: ${section.title.toLowerCase().replace(/\s/g, '_')}` : 'initializing_process...'}
            </div>
            <div className="w-12"></div> {/* Spacer for centering */}
          </div>

          {/* Code Stream Output */}
          <div 
            ref={scrollRef}
            className="p-6 h-[300px] overflow-y-auto font-mono text-xs sm:text-sm leading-relaxed text-gray-300 custom-scrollbar scroll-smooth"
          >
            {section.componentCode ? (
               <pre className="whitespace-pre-wrap break-all">
                 <span className="text-purple-400">const</span> <span className="text-yellow-200">CustomComponent</span> <span className="text-gray-400">=</span> <span className="text-blue-300">()</span> <span className="text-purple-400">{'=>'}</span> <span className="text-blue-300">{'{'}</span>
                 {'\n'}
                 {/* We strip the first line if it matches the const declaration to avoid duplication in visual, purely aesthetic */}
                 <span className="opacity-90">{section.componentCode.replace(/const\s+CustomComponent\s*=\s*\(\)\s*=>\s*\{/, '')}</span>
                 <span className="inline-block w-2 h-4 ml-1 bg-indigo-500 align-middle animate-pulse"></span>
               </pre>
            ) : (
               <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-2">
                 <span>&gt; Initializing React Environment...</span>
                 <span className="animate-pulse">&gt; Awaiting Byte Stream...</span>
               </div>
            )}
          </div>
          
          {/* Footer Info */}
          <div className="px-4 py-2 bg-gray-900/50 border-t border-gray-800 text-[10px] text-gray-500 font-mono flex justify-between">
            <span>TypeScript / React</span>
            <span>{section.componentCode?.length || 0} Chars Received</span>
          </div>
        </div>
      </div>
    );
  }

  // Live Mode: The Component
  return (
    <div 
      className="animate-in zoom-in-95 duration-700 fill-mode-backwards mb-12"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500 flex items-center gap-2">
            <span>⚡</span> {section.title}
          </h3>
          {section.summary && (
            <p className="text-sm text-gray-500 mt-1">{section.summary}</p>
          )}
        </div>
        <button 
          onClick={() => setShowSource(!showSource)}
          className="text-xs font-mono text-gray-500 hover:text-white underline decoration-dashed transition-colors"
        >
          {showSource ? 'Hide Source' : 'View Source'}
        </button>
      </div>

      <div className="bg-[#1e1e2e] border border-gray-700/50 rounded-xl overflow-hidden shadow-2xl relative transition-all duration-500 hover:shadow-indigo-500/10 hover:border-indigo-500/30">
        
        {/* Rendered Component Area */}
        <div className="relative min-h-[200px] w-full bg-gray-950/50">
          {error ? (
            <div className="p-6 bg-red-900/20 border-l-4 border-red-500 h-full">
              <h4 className="text-red-400 font-bold mb-2 text-sm uppercase tracking-wider">Compilation Error</h4>
              <p className="font-mono text-xs text-red-200 whitespace-pre-wrap">{error}</p>
            </div>
          ) : Component ? (
            <div className="p-1 animate-in fade-in duration-500">
              {/* We pass the section items/props to the generated component just in case it wants to use them */}
              <Component data={section.props || {}} items={section.items || []} />
            </div>
          ) : (
             // Fallback loader (should rarely be seen due to showTerminal logic, but good for safety)
             <div className="absolute inset-0 flex items-center justify-center">
                <span className="animate-spin text-2xl">⚡</span>
             </div>
          )}
        </div>

        {/* Source Code Drawer */}
        {(showSource) && (
           <div className="border-t border-gray-800 bg-[#0d1117] p-4 animate-in slide-in-from-top-2">
             <div className="flex items-center justify-center mb-2 opacity-50">
                <span className="text-[10px] font-mono uppercase text-gray-400">Generated.tsx</span>
                <div className="flex gap-1.5 ml-auto">
                   <div className="w-2 h-2 rounded-full bg-red-500/20"></div>
                   <div className="w-2 h-2 rounded-full bg-yellow-500/20"></div>
                   <div className="w-2 h-2 rounded-full bg-green-500/20"></div>
                </div>
             </div>
             <pre className="font-mono text-xs text-gray-400 overflow-x-auto max-h-64 custom-scrollbar">
               <code>{section.componentCode}</code>
             </pre>
           </div>
        )}
      </div>
    </div>
  );
};
