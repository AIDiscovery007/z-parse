
import React from 'react';
import { UniversalSection, RendererProps } from '../types';

export const KanbanRenderer: React.FC<RendererProps> = ({ data, isLoading }) => {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-md p-8 rounded-2xl border border-dashed border-gray-700 bg-gray-900/10 flex flex-col items-center text-center gap-4 opacity-60">
           <div className="text-4xl flex gap-1">
             <span className="block w-3 h-4 bg-gray-600 rounded-sm"></span>
             <span className="block w-3 h-4 bg-gray-600 rounded-sm opacity-50"></span>
             <span className="block w-3 h-4 bg-gray-600 rounded-sm opacity-30"></span>
           </div>
           <p className="text-gray-400 font-mono text-sm">Waiting for board data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#1e1e2e]">
      
      {/* Board Header */}
      <div className="flex-none px-6 py-4 border-b border-gray-700/50 bg-[#181825] flex justify-between items-center shadow-md z-10">
         <div>
            <h1 className="text-xl font-bold text-gray-100 flex items-center gap-2">
               <span className="text-purple-400">BOARD:</span> {data.mainTitle || 'Untitled Project'}
            </h1>
            <p className="text-xs text-gray-400 mt-1">{data.subTitle}</p>
         </div>
         <div className="flex gap-2">
            {data.stats?.map((stat, idx) => (
              stat ? (
                <div key={idx} className="flex flex-col items-end">
                  <span className="text-[10px] uppercase text-gray-500 font-bold">{stat.label}</span>
                  <span className="text-xs font-mono text-purple-300">{stat.value}</span>
                </div>
              ) : null
            ))}
         </div>
      </div>

      {/* Horizontal Scroll Container */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]">
        <div className="h-full flex gap-4 p-4 sm:p-6 min-w-max">
          
          {/* Columns */}
          {data.sections?.map((section: Partial<UniversalSection>, index: number) => (
            section ? (
              <div 
                 key={index} 
                 className="w-80 sm:w-96 flex flex-col h-full rounded-xl bg-[#181825]/90 border border-gray-700/50 shadow-xl backdrop-blur-sm animate-in fade-in zoom-in-95 duration-500"
                 style={{ animationDelay: `${index * 100}ms` }}
              >
                 {/* Column Header */}
                 <div className="flex-none p-4 border-b border-gray-700/50 flex justify-between items-center bg-gray-800/20 rounded-t-xl">
                   <h3 className="font-bold text-gray-200 truncate">{section.title}</h3>
                   <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full font-mono">
                     {section.items?.length || 0}
                   </span>
                 </div>
                 
                 {/* Cards Container (Vertically Scrollable) */}
                 <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                   {section.summary && (
                     <div className="text-xs text-gray-500 italic mb-2 px-1">
                       {section.summary}
                     </div>
                   )}

                   {section.items?.map((item, itemIndex) => (
                     item ? (
                       <div 
                         key={itemIndex} 
                         className="bg-[#24273a] hover:bg-[#2a2d40] p-4 rounded-lg shadow-sm border border-gray-700/30 cursor-grab active:cursor-grabbing group transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-purple-500/30"
                       >
                         <div className="flex justify-between items-start gap-2 mb-2">
                           <span className="text-lg">{item?.icon}</span>
                           {item?.tag && (
                             <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide
                               ${item.tag.includes('High') || item.tag.includes('Urgent') ? 'bg-red-500/20 text-red-300' : 
                                 item.tag.includes('Done') ? 'bg-green-500/20 text-green-300' : 'bg-gray-700 text-gray-400'}
                             `}>
                               {item.tag}
                             </span>
                           )}
                         </div>
                         <h4 className="font-semibold text-gray-200 text-sm mb-1 leading-snug">{item?.title}</h4>
                         <p className="text-xs text-gray-400 line-clamp-3 group-hover:line-clamp-none transition-all">
                           {item?.description}
                         </p>
                       </div>
                     ) : null
                   ))}
                   
                   {isLoading && index === (data.sections?.length || 0) - 1 && (
                     <div className="h-24 rounded-lg border-2 border-dashed border-gray-700/50 flex items-center justify-center opacity-50">
                       <span className="animate-pulse text-xs text-gray-500">Thinking...</span>
                     </div>
                   )}
                 </div>
              </div>
            ) : null
          ))}

          {/* Add Column Placeholder (Visual only) */}
          {isLoading && (
            <div className="w-80 h-full rounded-xl border-2 border-dashed border-gray-700/30 flex items-center justify-center opacity-30">
               <span className="text-4xl text-gray-600">+</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
