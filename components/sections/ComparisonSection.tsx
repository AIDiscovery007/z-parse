import React from 'react';
import { UniversalSection } from '../../types';

interface Props {
  section: Partial<UniversalSection>;
  delayIndex: number;
}

export const ComparisonSection: React.FC<Props> = ({ section, delayIndex }) => {
  return (
    <div 
      className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards"
      style={{ animationDelay: `${delayIndex * 150}ms` }}
    >
      <div className="mb-6 text-center sm:text-left">
        <h3 className="text-2xl font-bold text-white mb-2">
          {section.title}
        </h3>
        {section.summary && (
          <p className="text-gray-400 text-sm max-w-2xl">
            {section.summary}
          </p>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900/20">
        <div className="grid grid-cols-3 bg-gray-800/50 border-b border-gray-800 text-xs font-bold uppercase tracking-wider text-gray-400 p-4">
          <div className="col-span-1">Feature</div>
          <div className="col-span-1 text-center text-indigo-400">Option A</div>
          <div className="col-span-1 text-center text-purple-400">Option B</div>
        </div>

        <div className="divide-y divide-gray-800">
          {section.items?.map((item, itemIndex) => (
            item ? (
              <div 
                key={itemIndex} 
                className="grid grid-cols-3 p-4 hover:bg-gray-800/30 transition-colors items-center"
              >
                {/* Feature Name */}
                <div className="col-span-1 font-medium text-gray-200 text-sm flex items-center gap-2">
                  <span className="text-base opacity-70">{item.icon}</span>
                  <span>{item.title}</span>
                </div>

                {/* Value A */}
                <div className="col-span-1 text-center text-sm text-indigo-200/90 font-mono border-l border-gray-800/50">
                  {item.comparisonValueA || '-'}
                </div>

                {/* Value B */}
                <div className="col-span-1 text-center text-sm text-purple-200/90 font-mono border-l border-gray-800/50">
                  {item.comparisonValueB || '-'}
                </div>
              </div>
            ) : null
          ))}
        </div>
      </div>
    </div>
  );
};