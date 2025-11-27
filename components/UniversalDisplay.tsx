
import React from 'react';
import { UniversalContent, UniversalSection } from '../types';

interface Props {
  data: Partial<UniversalContent> | null;
  isLoading: boolean;
}

export const UniversalDisplay: React.FC<Props> = ({ data, isLoading }) => {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md p-8 rounded-2xl border border-gray-800 bg-gray-900/30 backdrop-blur-sm flex flex-col items-center text-center gap-4">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-ping"></div>
            <div className="relative flex items-center justify-center w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-700 shadow-xl">
               <span className="text-3xl filter drop-shadow-lg">✨</span>
            </div>
          </div>
          <div>
             <h3 className="text-gray-200 font-medium">Ready to Synthesize</h3>
             <p className="text-gray-500 text-sm mt-1">Enter a prompt above to begin the structural analysis.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto custom-scrollbar">
      {/* Added internal padding container to replace the external padding removed from App.tsx */}
      <div className="max-w-5xl mx-auto space-y-8 p-4 sm:p-8 pb-12">
        
        {/* 1. Hero Section - Card Style */}
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl opacity-20 blur transition duration-1000 group-hover:opacity-30"></div>
          <div className="relative bg-gray-900 rounded-2xl p-8 border border-gray-800 shadow-2xl overflow-hidden">
             
             {/* Background Decoration */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

             <div className="relative z-10">
                <div className="flex items-start justify-between gap-6 mb-6">
                   <div>
                      <h2 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight leading-tight">
                        {data.mainTitle || 'Processing Request...'}
                      </h2>
                      <p className="text-lg text-indigo-200/80 leading-relaxed max-w-2xl">
                        {data.subTitle}
                      </p>
                   </div>
                   <div className="hidden sm:flex flex-shrink-0 w-20 h-20 items-center justify-center bg-gray-800 rounded-2xl border border-gray-700 shadow-inner text-4xl">
                      {data.stats?.[0]?.icon || '💠'}
                   </div>
                </div>

                {/* Stats Grid - Horizontal */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-800/50">
                  {data.stats?.map((stat, idx) => (
                    stat ? (
                      <div key={idx} className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase tracking-wider">
                           <span>{stat.icon}</span>
                           <span>{stat.label}</span>
                        </div>
                        <span className="text-xl font-medium text-white">{stat.value}</span>
                      </div>
                    ) : null
                  ))}
                </div>
             </div>
          </div>
        </div>

        {/* 2. Content Sections */}
        <div className="space-y-12">
          {data.sections?.map((section: Partial<UniversalSection>, index: number) => (
            section ? (
              <div 
                key={index} 
                className="animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-backwards"
                style={{ animationDelay: `${index * 150}ms` }}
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

                {/* Items Grid - Auto sizing */}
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
            ) : null
          ))}
          
          {isLoading && (
            <div className="flex items-center justify-center p-12 border-2 border-dashed border-gray-800 rounded-xl bg-gray-900/20">
              <div className="flex flex-col items-center gap-3">
                <div className="flex gap-2">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-75"></span>
                  <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-150"></span>
                  <span className="w-2 h-2 bg-pink-500 rounded-full animate-bounce delay-300"></span>
                </div>
                <span className="text-xs font-mono text-gray-500 uppercase tracking-widest animate-pulse">Generating Content...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
