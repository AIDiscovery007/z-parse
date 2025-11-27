
import React from 'react';
import { UniversalSection, RendererProps } from '../types';

export const DocumentRenderer: React.FC<RendererProps> = ({ data, isLoading }) => {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-[#0a0a0a]">
        <div className="text-center opacity-50">
          <div className="text-4xl mb-2 font-serif italic">The Blank Page</div>
          <p className="text-sm font-serif text-gray-400">Waiting for your story...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto custom-scrollbar bg-[#0a0a0a]">
      <div className="max-w-3xl mx-auto space-y-12 p-8 sm:p-16 pb-24">
        
        {/* 1. Header (Editorial Style) */}
        <div className="space-y-6 text-center sm:text-left animate-in fade-in duration-1000">
          {data.stats?.[0]?.icon && (
            <div className="text-5xl mb-4 sm:hidden">{data.stats[0].icon}</div>
          )}
          
          <h1 className="text-4xl sm:text-6xl font-serif font-bold text-gray-100 leading-tight tracking-tight">
            {data.mainTitle || 'Untitled Document'}
          </h1>
          
          <p className="text-xl sm:text-2xl font-serif text-gray-400 italic leading-relaxed border-l-2 border-gray-800 pl-6 my-8">
            {data.subTitle}
          </p>

          {/* Stats as meta-line */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-2 text-sm font-mono text-gray-500 uppercase tracking-widest border-t border-b border-gray-900 py-4">
            {data.stats?.map((stat, idx) => (
              stat ? (
                <div key={idx} className="flex items-center gap-2">
                  <span className="opacity-50">{stat.icon}</span>
                  <span>{stat.label}: <span className="text-gray-300">{stat.value}</span></span>
                </div>
              ) : null
            ))}
          </div>
        </div>

        {/* 2. Content Body */}
        <div className="space-y-16">
          {data.sections?.map((section: Partial<UniversalSection>, index: number) => (
            section ? (
              <div 
                key={index} 
                className="animate-in fade-in slide-in-from-bottom-4 duration-1000"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="mb-8">
                  <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-gray-200 mb-2 flex items-baseline gap-4">
                    <span className="text-sm font-mono text-gray-600 font-normal opacity-50">0{index + 1}</span>
                    {section.title}
                  </h2>
                  {section.summary && (
                    <p className="text-gray-500 font-serif italic ml-10">
                      {section.summary}
                    </p>
                  )}
                </div>

                <div className="space-y-8 pl-0 sm:pl-10 border-l border-gray-900">
                  {section.items?.map((item, itemIndex) => (
                    item ? (
                      <div key={itemIndex} className="group relative">
                        <div className="absolute -left-[41px] top-1 w-2 h-2 rounded-full bg-gray-800 group-hover:bg-gray-600 transition-colors hidden sm:block"></div>
                        
                        <div className="flex items-baseline justify-between mb-1">
                          <h3 className="text-lg sm:text-xl font-bold text-gray-300 group-hover:text-white transition-colors">
                            {item?.title}
                          </h3>
                          {item?.tag && (
                            <span className="text-xs font-mono text-gray-600 border border-gray-800 px-2 py-0.5 rounded-full">
                              {item.tag}
                            </span>
                          )}
                        </div>
                        
                        <p className="text-gray-400 font-serif text-lg leading-relaxed text-justify">
                          {item?.description}
                        </p>
                      </div>
                    ) : null
                  ))}
                </div>
              </div>
            ) : null
          ))}
        </div>

        {isLoading && (
          <div className="flex justify-center py-12">
            <span className="font-serif italic text-gray-600 animate-pulse">
              Writing more...
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
