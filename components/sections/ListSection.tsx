import React from 'react';
import { UniversalSection } from '../../types';

interface Props {
  section: Partial<UniversalSection>;
  delayIndex: number;
}

export const ListSection: React.FC<Props> = ({ section, delayIndex }) => {
  return (
    <div 
      className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards"
      style={{ animationDelay: `${delayIndex * 150}ms` }}
    >
      <div className="flex items-end gap-4 mb-6 border-b border-gray-800 pb-2">
        <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-white">
          {section.title}
        </h3>
        {section.summary && (
          <span className="text-sm text-gray-500 pb-1 italic hidden sm:inline-block max-w-xl truncate">
             — {section.summary}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {section.items?.map((item, itemIndex) => (
          item ? (
            <div 
              key={itemIndex} 
              className="group bg-gray-900/40 hover:bg-gray-800/60 border border-gray-800/50 hover:border-indigo-500/30 p-5 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/5 flex flex-col gap-3"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="flex items-center gap-3">
                   <span className="text-2xl filter grayscale group-hover:grayscale-0 transition-all duration-300">{item?.icon || '•'}</span>
                   <h4 className="text-gray-100 font-semibold text-lg leading-tight">
                     {item?.title}
                   </h4>
                </div>
                {item?.tag && (
                  <span className="text-[10px] font-mono bg-gray-800 text-gray-400 px-2 py-1 rounded border border-gray-700/50 whitespace-nowrap">
                    {item.tag}
                  </span>
                )}
              </div>
              
              <p className="text-gray-400 text-sm leading-relaxed pl-1">
                {item?.description}
              </p>
            </div>
          ) : null
        ))}
      </div>
    </div>
  );
};