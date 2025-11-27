
import React from 'react';
import { UniversalSection, RendererProps } from '../types';

export const TimelineRenderer: React.FC<RendererProps> = ({ data, isLoading }) => {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md p-8 rounded-2xl border border-dashed border-gray-700 bg-gray-900/10 flex flex-col items-center text-center gap-4 opacity-60">
           <div className="text-4xl">⏳</div>
           <p className="text-gray-400 font-mono text-sm">Awaiting temporal data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto custom-scrollbar">
      <div className="max-w-4xl mx-auto p-6 sm:p-12 pb-24">
        
        {/* Header */}
        <div className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
           <h1 className="text-3xl sm:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 mb-4">
             {data.mainTitle || 'Timeline View'}
           </h1>
           <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed">
             {data.subTitle}
           </p>
           
           {/* Stats as chips */}
           <div className="flex flex-wrap justify-center gap-3 mt-6">
              {data.stats?.map((stat, idx) => (
                stat ? (
                  <span key={idx} className="bg-gray-800/50 border border-gray-700 px-3 py-1 rounded-full text-xs font-mono text-gray-300 flex items-center gap-2">
                    <span>{stat.icon}</span>
                    <span className="opacity-70">{stat.label}:</span>
                    <span className="font-bold text-white">{stat.value}</span>
                  </span>
                ) : null
              ))}
           </div>
        </div>

        {/* Timeline Container */}
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500/50 via-purple-500/50 to-transparent sm:-translate-x-1/2"></div>

          <div className="space-y-12 sm:space-y-24">
            {data.sections?.map((section: Partial<UniversalSection>, index: number) => {
               if (!section) return null;
               
               const isEven = index % 2 === 0;
               
               return (
                <div 
                  key={index} 
                  className={`relative flex flex-col sm:flex-row gap-8 sm:gap-0 ${isEven ? 'sm:flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-8 duration-700`}
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  
                  {/* Timeline Node (Center Dot) */}
                  <div className="absolute left-4 sm:left-1/2 w-4 h-4 rounded-full bg-gray-950 border-4 border-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)] transform -translate-x-1.5 sm:-translate-x-1/2 mt-1.5 z-10"></div>

                  {/* Empty Spacer for alternating layout */}
                  <div className="flex-1 hidden sm:block"></div>

                  {/* Content Card */}
                  <div className={`flex-1 pl-12 sm:pl-0 ${isEven ? 'sm:pr-12 sm:text-right' : 'sm:pl-12 text-left'}`}>
                    <div className="group">
                      <div className={`inline-block mb-2 text-sm font-mono text-blue-400 font-bold uppercase tracking-wider ${isEven ? 'sm:ml-auto' : ''}`}>
                         {section.summary ? section.summary : `Phase ${index + 1}`}
                      </div>
                      
                      <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-blue-300 transition-colors">
                        {section.title}
                      </h3>

                      <div className={`space-y-4 ${isEven ? 'sm:items-end' : 'sm:items-start'} flex flex-col`}>
                        {section.items?.map((item, itemIndex) => (
                          item ? (
                            <div 
                              key={itemIndex} 
                              className={`bg-gray-900/80 border border-gray-800 p-4 rounded-lg hover:border-blue-500/30 transition-all shadow-lg w-full ${isEven ? 'origin-right' : 'origin-left'}`}
                            >
                               <div className={`flex items-center gap-3 mb-2 ${isEven ? 'sm:flex-row-reverse' : ''}`}>
                                  <span className="text-xl">{item?.icon || '🔹'}</span>
                                  <h4 className="font-semibold text-gray-200">{item?.title}</h4>
                                  {item?.tag && (
                                    <span className="text-[10px] bg-blue-900/30 text-blue-300 px-2 py-0.5 rounded border border-blue-500/20 ml-auto sm:ml-0">
                                      {item.tag}
                                    </span>
                                  )}
                               </div>
                               <p className="text-sm text-gray-400 leading-relaxed">
                                 {item?.description}
                               </p>
                            </div>
                          ) : null
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
               );
            })}
          </div>
        </div>

        {isLoading && (
           <div className="mt-12 flex flex-col items-center gap-4 opacity-50">
              <div className="w-0.5 h-12 bg-gradient-to-b from-gray-700 to-transparent"></div>
              <div className="animate-spin text-2xl">⏳</div>
           </div>
        )}
      </div>
    </div>
  );
};
