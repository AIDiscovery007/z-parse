import React, { useState, useCallback, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { RawDataDisplay } from './components/RawDataDisplay';
import { SystemRenderer } from './components/SystemRenderer';
import { DynamicRenderer } from './components/DynamicRenderer';
import { ViewForgeModal } from './components/ViewForgeModal';
import { parsePartialJson } from './utils/jsonFixer';
import { UniversalContent, ViewMode, CustomView } from './types';

const CUSTOM_VIEWS_STORAGE_KEY = 'zparse.customViews';

export default function App() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [rawData, setRawData] = useState('');
  const [parsedData, setParsedData] = useState<Partial<UniversalContent> | null>(null);
  const [streamTime, setStreamTime] = useState(0);
  
  // State for views
  const [viewMode, setViewMode] = useState<ViewMode>('system');
  const [customViews, setCustomViews] = useState<CustomView[]>([]);
  const [hasHydratedViews, setHasHydratedViews] = useState(false);
  const [isForgeOpen, setIsForgeOpen] = useState(false);
  
  // Phase 4: Smart Mode Detection State
  const [detectedMode, setDetectedMode] = useState<string | null>(null);
  const [showModeToast, setShowModeToast] = useState(false);
  
  const [userPrompt, setUserPrompt] = useState(
    'Design a dashboard for a Mars colony habitat'
  );

  // Timer logic for the status bar
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isStreaming) {
      const startTime = Date.now();
      interval = setInterval(() => {
        setStreamTime((Date.now() - startTime) / 1000);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isStreaming]);

  // Phase 4: Smart Routing / Notification Logic
  useEffect(() => {
    if (parsedData?.contentMode && parsedData.contentMode !== 'standard' && parsedData.contentMode !== detectedMode) {
      setDetectedMode(parsedData.contentMode);
      setShowModeToast(true);
      
      // Auto-hide toast highlight after 3s (keeps the text, just removes the highlight)
      const timer = setTimeout(() => setShowModeToast(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [parsedData?.contentMode, detectedMode]);

  // Hydrate saved forged views from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CUSTOM_VIEWS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setCustomViews(parsed);
        }
      }
    } catch (error) {
      console.error('Failed to restore forged views', error);
    } finally {
      setHasHydratedViews(true);
    }
  }, []);

  // Persist forged views to localStorage
  useEffect(() => {
    if (!hasHydratedViews) return;
    try {
      localStorage.setItem(CUSTOM_VIEWS_STORAGE_KEY, JSON.stringify(customViews));
    } catch (error) {
      console.error('Failed to persist forged views', error);
    }
  }, [customViews, hasHydratedViews]);
  
  const startStream = useCallback(async () => {
    if (!userPrompt.trim()) return;

    // Reset state
    setRawData('');
    setParsedData(null);
    setStreamTime(0);
    setIsStreaming(true);
    setDetectedMode(null); // Reset mode detection

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const streamResult = await ai.models.generateContentStream({
        model: 'gemini-3-pro-preview',
        contents: [
          { role: 'user', parts: [ { text: `
            You are a UNIVERSAL POLYMORPHIC STRUCTURALIZER AI (Version 5.0 - GENESIS).
            Your goal is to take ANY user prompt and structure it into a strictly defined JSON format.
            You have a special capability: "Generative UI". You can write React code inside the JSON to render custom components on the fly.

            USER PROMPT: "${userPrompt}"

            --- STEP 1: INTENT ANALYSIS ---
            Determine the 'contentMode' and the best 'section.type' for each part of the answer.
            - "tutorial": Code guides, step-by-step. Use 'code_block' or 'step_process'.
            - "comparison": A vs B. Use 'key_value_grid'.
            - "analysis": Data heavy. 
            - "creative": Stories.
            - "standard": Fallback.

            --- STEP 2: GENERATIVE UI DECISION ---
            If the user asks for something VISUAL, INTERACTIVE, or SPECIFIC (e.g., "Calculator", "Countdown Timer", "Stock Chart", "Mars Dashboard", "Color Palette Generator"), you MUST use the 'react_component' section type.
            
            --- STEP 3: STRUCTURE GENERATION ---
            Adhere to this JSON Schema. Ensure strict validity.

            REQUIRED JSON SCHEMA:
            {
              "contentMode": "string ('standard' | 'tutorial' | 'comparison' | 'analysis' | 'creative')",
              "mainTitle": "string",
              "subTitle": "string",
              "stats": [{ "label": "string", "value": "string", "icon": "string (Single Emoji)" }],
              "sections": [
                {
                  "type": "string ('list' | 'code_block' | 'key_value_grid' | 'step_process' | 'react_component')",
                  "title": "string",
                  "summary": "string",
                  
                  // For Standard Types:
                  "items": [
                    { 
                      "title": "string", 
                      "description": "string", 
                      "tag": "string", 
                      "icon": "string (Single Emoji)",
                      "codeLanguage": "string",
                      "comparisonValueA": "string",
                      "comparisonValueB": "string"
                    }
                  ],

                  // For 'react_component' Type ONLY:
                  // Write the full React component code here as a string.
                  "componentCode": "string (The Raw React Code)",
                  "props": { "any_json_data": "value" } 
                }
              ]
            }

            ONE-SHOT EXAMPLE (STRICTLY FOLLOW THIS FORMAT):
            {
              "contentMode": "analysis",
              "mainTitle": "System Status",
              "subTitle": "Operational metrics.",
              "stats": [{ "label": "CPU", "value": "45%", "icon": "🖥️" }],
              "sections": [
                 {
                   "type": "list",
                   "title": "Modules",
                   "items": [{ "title": "Core", "description": "Active", "icon": "✅" }]
                 }
              ]
            }

            GENERAL RULES:
            1. 'icon' fields MUST be strictly a single Unicode Emoji (e.g. ⚡, 📦, 👤). DO NOT use text descriptions or Unicode escape sequences (e.g. \\u26A1).
            2. For 'react_component' code:
               - Write a SINGLE Functional Component.
               - Assign it to 'const CustomComponent = ...'. THIS IS CRITICAL.
               - Use Tailwind CSS for ALL styling.
               - NO import statements.
               - Receive props via ({ data, items }).
               - ESCAPE your JSON strings properly!
            3. CRITICAL: DO NOT Output Markdown code blocks (e.g. \`\`\`json). Output RAW JSON only. Start immediately with '{'.

            Start streaming JSON immediately.
          `} ] }
        ],
        config: {
          thinkingConfig: {
            thinkingLevel: "HIGH",
          },
          responseMimeType: "application/json",
          maxOutputTokens: 65536,
          temperature: 0.7
        }
      });

      let accumulatedString = '';

      for await (const chunk of streamResult) {
        const chunkText = chunk.text || '';
        accumulatedString += chunkText;
        
        setRawData(accumulatedString);

        const partialData = parsePartialJson<UniversalContent>(accumulatedString);
        if (partialData) {
          setParsedData(partialData);
        }
      }
    } catch (error) {
      console.error("Stream error:", error);
      setRawData((prev) => prev + `\n\n[Error: ${error instanceof Error ? error.message : 'Unknown error'}]`);
    } finally {
      setIsStreaming(false);
    }
  }, [userPrompt]);

  const handleCustomViewCreated = (newView: CustomView) => {
    setCustomViews(prev => [...prev, newView]);
    setViewMode(newView.id);
  };

  const handleDeleteCustomView = (id: string) => {
    setCustomViews(prev => prev.filter(view => view.id !== id));
    if (viewMode === id) {
      setViewMode('system');
    }
  };

  const handleDownloadView = (view: CustomView) => {
    try {
      const blob = new Blob([view.code], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Sanitize filename to be safe
      const safeName = view.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      a.download = `${safeName}.tsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Download failed:", e);
    }
  };

  const renderContent = () => {
    // 1. Check Custom Views first
    const customView = customViews?.find(v => v.id === viewMode);
    if (customView) {
      return <DynamicRenderer code={customView.code} data={parsedData} isLoading={isStreaming} />;
    }

    // 2. Default System View (Polymorphic)
    return <SystemRenderer data={parsedData} isLoading={isStreaming} />;
  };

  // Find active custom view for the toolbar logic
  const activeCustomView = customViews.find(v => v.id === viewMode);

  return (
    <div className="h-screen w-full bg-gray-950 text-white flex flex-col overflow-hidden font-sans selection:bg-indigo-500/30">
      
      {/* Top Navigation Bar */}
      <header className="flex-none h-16 border-b border-gray-800 bg-gray-950/80 backdrop-blur-md flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-3 w-64">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="text-lg font-bold">G</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="font-bold text-gray-100 tracking-tight leading-none">Gemini 2.5</h1>
            <div className="flex items-center gap-2 text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-0.5">
              <span>Universal Stream</span>
            </div>
          </div>
        </div>

        {/* Compact Input Area */}
        <div className="flex-1 max-w-3xl mx-4">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg opacity-20 group-focus-within:opacity-50 transition duration-500 blur"></div>
            <div className="relative flex items-center bg-gray-900 rounded-lg border border-gray-800">
              <input 
                type="text"
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isStreaming && startStream()}
                placeholder="Try: 'Mars colony dashboard' or 'Timer app with reset button'..."
                className="flex-1 bg-transparent border-none py-2.5 px-4 text-sm focus:ring-0 placeholder-gray-600 text-gray-200"
              />
              <button
                onClick={isStreaming ? () => {} : startStream}
                disabled={isStreaming || !userPrompt.trim()}
                className={`
                  mx-1 px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all
                  ${isStreaming 
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'}
                `}
              >
                {isStreaming ? 'STOP' : 'RUN'}
              </button>
            </div>
          </div>
        </div>

        <div className="w-64 flex justify-end">
           <div className="flex items-center gap-2 text-xs text-gray-500">
             <span className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-green-500 animate-pulse' : 'bg-gray-600'}`}></span>
             <span>{isStreaming ? 'Live Connection' : 'System Ready'}</span>
           </div>
        </div>
      </header>

      {/* Main Workspace Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-4 min-h-0 divide-y lg:divide-y-0 lg:divide-x divide-gray-800 bg-gray-950 relative">
        
        {/* LEFT COLUMN: TERMINAL / LOGS (25%) */}
        <section className="lg:col-span-1 flex flex-col bg-gray-950 min-h-[200px] lg:min-h-0 lg:order-1 order-2 overflow-hidden">
           <RawDataDisplay data={rawData} />
        </section>

        {/* RIGHT COLUMN: MAIN VISUALIZATION (75%) */}
        <section className="lg:col-span-3 flex flex-col bg-gray-900/30 relative lg:order-2 order-1 overflow-hidden min-h-0 transition-colors duration-500">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/10 via-gray-950/0 to-gray-950/0 pointer-events-none"></div>
          
          {/* Main scrollable area */}
          <div className="flex-1 overflow-hidden relative">
            {renderContent()}
          </div>

          {/* Status Bar / View Switcher */}
          <div className="flex-none h-12 border-t border-gray-800 bg-gray-950/80 backdrop-blur flex items-center justify-between px-4 text-[10px] font-mono text-gray-500 uppercase z-10 overflow-x-auto no-scrollbar">
             <div className="flex items-center gap-6 flex-shrink-0">
               <div className="flex items-center gap-2 min-w-[100px]">
                 <span className={isStreaming ? 'text-green-400 animate-pulse' : 'text-gray-500'}>
                   ● {isStreaming ? 'SYNTHESIZING' : 'IDLE'}
                 </span>
               </div>
               <span className="hidden sm:inline">Time: {streamTime.toFixed(1)}s</span>
               <span className="hidden sm:inline">Tokens: {rawData.length}</span>

               {/* Context Mode Indicator */}
               {detectedMode && (
                 <div className={`
                   flex items-center gap-2 transition-all duration-500
                   ${showModeToast 
                     ? 'text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.3)]' 
                     : 'text-gray-500'}
                 `}>
                    <span className="text-xs">✨</span>
                    <span>Context: <span className="text-gray-300 font-bold">{detectedMode}</span></span>
                 </div>
               )}
             </div>

             {/* View Switcher Controls */}
             <div className="flex items-center gap-2 bg-gray-900 p-0.5 rounded-lg border border-gray-800 flex-shrink-0 ml-4">
                <ViewButton id="system" label="SYSTEM" icon="⊞" activeId={viewMode} onClick={setViewMode} />
                
                <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-100 text-[9px] font-bold tracking-wider uppercase shadow-[0_0_0_1px_rgba(16,185,129,0.25)]">
                  <span className="text-sm leading-none">💾</span>
                  <span>Saved {customViews.length}</span>
                </div>

                {/* Separator for Custom Views */}
                {customViews?.length > 0 && <div className="w-px h-4 bg-gray-800 mx-1"></div>}
                
                {(customViews || []).map(view => (
                  <ViewButton 
                    key={view.id} 
                    id={view.id} 
                    label={view.name.toUpperCase().substring(0, 6)} 
                    icon={view.icon} 
                    activeId={viewMode} 
                    onClick={setViewMode}
                    isDeletable
                    onDelete={() => handleDeleteCustomView(view.id)}
                  />
                ))}
                
                {/* Download Button - Only visible if active view is a custom view */}
                {activeCustomView && (
                  <button
                    onClick={() => handleDownloadView(activeCustomView)}
                    className="px-2 py-1 mx-1 rounded flex items-center gap-1 transition-all text-emerald-400 hover:text-white hover:bg-emerald-600/20 border border-transparent hover:border-emerald-500/30"
                    title="Download Template (.tsx)"
                  >
                    <span className="text-lg leading-none">↓</span>
                  </button>
                )}

                <button
                  onClick={() => setIsForgeOpen(true)}
                  className="px-2 py-1 rounded flex items-center gap-1 transition-all text-indigo-400 hover:text-white hover:bg-indigo-600/20"
                  title="Forge New View (AI)"
                >
                  <span className="text-lg leading-none font-bold">+</span>
                </button>
             </div>
          </div>
        </section>

      </main>

      {/* The UI Forge Modal */}
      <ViewForgeModal 
        isOpen={isForgeOpen} 
        onClose={() => setIsForgeOpen(false)} 
        onViewCreated={handleCustomViewCreated} 
      />
    </div>
  );
}

interface ViewButtonProps {
  id: string;
  label: string;
  icon: string;
  activeId: string;
  onClick: (id: any) => void;
  isDeletable?: boolean;
  onDelete?: () => void;
}

const ViewButton: React.FC<ViewButtonProps> = ({ id, label, icon, activeId, onClick, isDeletable, onDelete }) => {
  const isActive = activeId === id;
  return (
    <div className="relative group flex-shrink-0">
      {isDeletable && onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); e.preventDefault(); onDelete(); }}
          className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-600 text-white text-[10px] leading-none flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all shadow-lg shadow-red-500/30 border border-red-300/60"
          title="删除此自定义 UI"
        >
          ×
        </button>
      )}
      <button
        onClick={() => onClick(id)}
        className={`
          px-2 sm:px-3 py-1.5 rounded flex items-center gap-2 transition-all border
          ${isActive
            ? 'bg-gray-800 text-white shadow-lg border-gray-700' 
            : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800 border-transparent'}
        `}
        title={label}
      >
        <span className="text-lg leading-none">{icon}</span>
        <span className="font-bold tracking-wider hidden sm:inline text-[9px]">{label}</span>
      </button>
    </div>
  );
}
