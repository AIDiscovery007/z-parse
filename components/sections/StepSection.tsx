import React from 'react';
import { UniversalSection } from '../../types';

interface Props {
  section: Partial<UniversalSection>;
  delayIndex: number;
}

export const StepSection: React.FC<Props> = ({ section, delayIndex }) => {
  return (
    <div 
      className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards"
      style={{ animationDelay: `${delayIndex * 150}ms` }}
    >
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-white mb-1">
          {section.title}
        </h3>
        {section.summary && (
          <p className="text-indigo-400 text-xs font-bold uppercase tracking-widest">
            {section.summary}
          </p>
        )}
      </div>

      <div className="space-y-0 relative">
        {/* Continuous Line */}
        <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-gray-800"></div>

        {section.items?.map((item, itemIndex) => (
          item ? (
            <div 
              key={itemIndex} 
              className="relative flex gap-6 pb-8 group last:pb-0"
            >
              {/* Step Number Badge */}
              <div className="relative z-10 flex-none w-12 h-12 rounded-xl bg-gray-900 border border-gray-700 group-hover:border-indigo-500 transition-colors flex items-center justify-center shadow-lg">
                <span className="text-lg font-bold text-white group-hover:text-indigo-400">
                  {itemIndex + 1}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 pt-1">
                <div className="bg-gray-800/40 border border-gray-800 rounded-lg p-5 hover:bg-gray-800/60 transition-all">
                  <div className="flex justify-between items-start mb-2">
                     <h4 className="text-lg font-bold text-white flex items-center gap-2">
                       {item.title}
                       {item.icon && <span className="opacity-80 text-base">{item.icon}</span>}
                     </h4>
                     {item.tag && (
                       <span className="text-[10px] font-bold uppercase bg-gray-900 text-gray-500 px-2 py-1 rounded">
                         {item.tag}
                       </span>
                     )}
                  </div>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ) : null
        ))}
      </div>
    </div>
  );
};