
import React from 'react';
import { RendererProps, ContentMode, UniversalSection } from '../types';
import { ListSection } from './sections/ListSection';
import { CodeSection } from './sections/CodeSection';
import { ComparisonSection } from './sections/ComparisonSection';
import { StepSection } from './sections/StepSection';
import { GenerativeSection } from './sections/GenerativeSection';
import { SystemIdleState } from './SystemIdleState';

export const SystemRenderer: React.FC<RendererProps> = ({ data, isLoading }) => {
  // If we are loading but have no data yet, show the "Uplink" state
  if ((!data || Object.keys(data).length === 0) && isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 border-2 border-indigo-500/30 rounded-full animate-[spin_3s_linear_infinite]"></div>
              <div className="absolute inset-0 w-12 h-12 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
            </div>
            <div className="text-center">
              <p className="font-mono text-xs text-indigo-400 font-bold tracking-[0.2em] animate-pulse">ESTABLISHING UPLINK</p>
              <p className="font-mono text-[10px] text-gray-500 mt-2">Parsing incoming byte stream...</p>
            </div>
          </div>
      </div>
    );
  }

  // If we are NOT loading and still have no data, show Idle state
  if (!data || Object.keys(data).length === 0) {
    return <SystemIdleState />;
  }

  // Phase 4: Smart UI Adaptation
  // Dynamically adjust container styling based on ContentMode
  const getContainerStyle = (mode?: ContentMode) => {
    switch (mode) {
      case 'tutorial':
        return 'max-w-6xl font-mono'; // Wider, mono for code
      case 'comparison':
        return 'max-w-7xl'; // Extra wide for tables
      case 'creative':
        return 'max-w-3xl font-serif'; // Narrower, readable for stories
      case 'analysis':
          return 'max-w-6xl';
      default:
        return 'max-w-5xl'; // Standard
    }
  };

  const containerClass = `mx-auto space-y-8 p-4 sm:p-8 pb-12 transition-all duration-500 ${getContainerStyle(data.contentMode)}`;

  return (
    <div className="h-full overflow-y-auto custom-scrollbar">
      <div className={containerClass}>
        
        {/* 1. Hero Section - Smart Header */}
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl opacity-20 blur transition duration-1000 group-hover:opacity-30"></div>
          <div className="relative bg-gray-900 rounded-2xl p-8 border border-gray-800 shadow-2xl overflow-hidden">
              
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-6 mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                          {data.contentMode && (
                            <span className={`
                              px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border
                              ${data.contentMode === 'tutorial' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
                                data.contentMode === 'comparison' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' :
                                data.contentMode === 'creative' ? 'bg-pink-500/20 text-pink-300 border-pink-500/30' :
                                'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'}
                            `}>
                              MODE: {data.contentMode}
                            </span>
                          )}
                      </div>
                      <h2 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight leading-tight">
                        {data.mainTitle || 'Processing Request...'}
                      </h2>
                      <p className="text-lg text-indigo-200/80 leading-relaxed max-w-2xl">
                        {data.subTitle}
                      </p>
                    </div>
                    {/* Icon Container: Added overflow-hidden to handle text fallbacks gracefully */}
                    <div className="hidden sm:flex flex-shrink-0 w-20 h-20 items-center justify-center bg-gray-800 rounded-2xl border border-gray-700 shadow-inner text-4xl overflow-hidden">
                      {data.stats?.[0]?.icon || '💠'}
                    </div>
                </div>

                {/* Stats Grid - Horizontal */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-800/50">
                  {data.stats?.map((stat, idx) => (
                    stat && (
                      <div key={idx} className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-gray-500 text-xs font-bold uppercase tracking-wider">
                            <span>{stat.icon}</span>
                            <span>{stat.label}</span>
                        </div>
                        <span className="text-xl font-medium text-white">{stat.value}</span>
                      </div>
                    )
                  ))}
                </div>
              </div>
          </div>
        </div>

        {/* 2. Content Sections - The Factory */}
        <div className="space-y-12">
          {data.sections?.map((section: Partial<UniversalSection>, index: number) => {
            if (!section) return null;
            const isLast = index === (data.sections?.length || 0) - 1;
            
            // Phase 3 & 5: The Renderer Factory
            switch (section.type) {
              case 'react_component':
                return <GenerativeSection 
                  key={index} 
                  section={section} 
                  delayIndex={index} 
                  isStreaming={isLoading}
                  isLast={isLast}
                />;
              case 'code_block':
                return <CodeSection key={index} section={section} delayIndex={index} />;
              case 'key_value_grid':
                return <ComparisonSection key={index} section={section} delayIndex={index} />;
              case 'step_process':
                return <StepSection key={index} section={section} delayIndex={index} />;
              case 'list':
              default:
                return <ListSection key={index} section={section} delayIndex={index} />;
            }
          })}
          
          {isLoading && (
            <div className="flex items-center justify-center p-12 border-2 border-dashed border-gray-800 rounded-xl bg-gray-900/20">
              <div className="flex flex-col items-center gap-3">
                <div className="flex gap-2">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-75"></span>
                  <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-150"></span>
                  <span className="w-2 h-2 bg-pink-500 rounded-full animate-bounce delay-300"></span>
                </div>
                <span className="text-xs font-mono text-gray-500 uppercase tracking-widest animate-pulse">
                  Synthesizing Structure...
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
