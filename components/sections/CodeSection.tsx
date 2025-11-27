import React from 'react';
import { UniversalSection } from '../../types';

interface Props {
  section: Partial<UniversalSection>;
  delayIndex: number;
}

export const CodeSection: React.FC<Props> = ({ section, delayIndex }) => {
  return (
    <div 
      className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards"
      style={{ animationDelay: `${delayIndex * 150}ms` }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-emerald-400 font-mono">
          {section.title}
        </h3>
        {section.summary && (
          <span className="text-xs text-emerald-500/50 font-mono">
             // {section.summary}
          </span>
        )}
      </div>

      <div className="space-y-6">
        {section.items?.map((item, itemIndex) => (
          item ? (
            <div 
              key={itemIndex} 
              className="rounded-lg overflow-hidden border border-gray-800 bg-[#0d1117] shadow-xl"
            >
              {/* File Header */}
              <div className="flex items-center justify-between px-4 py-2 bg-gray-800/30 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{item.icon || '📄'}</span>
                  <span className="text-sm font-mono text-gray-300 font-bold">{item.title}</span>
                </div>
                <div className="flex items-center gap-2">
                   {item.codeLanguage && (
                     <span className="text-[10px] uppercase font-bold text-gray-500 bg-gray-800 px-2 py-0.5 rounded">
                       {item.codeLanguage}
                     </span>
                   )}
                   <div className="flex gap-1.5">
                     <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                     <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                     <div className="w-2.5 h-2.5 rounded-full bg-green-500/20"></div>
                   </div>
                </div>
              </div>

              {/* Code Body */}
              <div className="p-4 overflow-x-auto custom-scrollbar">
                <pre className="font-mono text-sm leading-relaxed text-gray-300">
                  <code>{item.description}</code>
                </pre>
              </div>

              {/* Footer Meta */}
              {item.tag && (
                <div className="px-4 py-2 bg-gray-800/10 border-t border-gray-800 text-[10px] text-gray-500 font-mono">
                  &gt; {item.tag}
                </div>
              )}
            </div>
          ) : null
        ))}
      </div>
    </div>
  );
};
