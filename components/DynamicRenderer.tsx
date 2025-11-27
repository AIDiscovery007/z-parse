
import React, { useEffect, useState, useMemo } from 'react';
import { RendererProps, UniversalContent, UniversalSection } from '../types';
import { GenerativeSection } from './sections/GenerativeSection';
import { SystemIdleState } from './SystemIdleState';

interface Props extends RendererProps {
  code: string;
}

export const DynamicRenderer: React.FC<Props> = ({ data, isLoading, code }) => {
  const [Component, setComponent] = useState<React.FC<RendererProps> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;

    try {
      // 1. Transpile JSX/ES6 to ES5 using Babel Standalone (loaded in index.html)
      const babel = (window as any).Babel;
      if (!babel) {
        throw new Error("Babel is not loaded. Cannot compile custom view.");
      }

      // The code from AI does NOT have a top-level return (to satisfy Babel parser).
      // We transpile it first.
      // We rely on 'react' preset for JSX. 
      // We intentionally avoid 'env' and 'retainLines' to prevent known runtime crashes in standalone mode.
      const transformedResult = babel.transform(code, {
        presets: ['react'],
        filename: 'dynamic_view.js' 
      });

      const transpiledCode = transformedResult.code;

      // 2. Create a factory function to generate the component
      // We inject 'React' AND 'GenerativeSection' into the scope.
      // We appended the return statement manually here for the Function body.
      // This assumes the code defines a variable named 'CustomComponent' (as requested in Prompt).
      const createComponent = new Function('React', 'GenerativeSection', `${transpiledCode}\nreturn CustomComponent;`);

      // 3. Instantiate the component
      // Pass GenerativeSection as the second argument
      const GeneratedComponent = createComponent(React, GenerativeSection);

      setComponent(() => GeneratedComponent);
      setError(null);
    } catch (err) {
      // During streaming, syntax errors are expected. We capture them but logic below prevents flashing.
      // console.warn("Compilation Warning:", err); 
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [code]);

  // Ensure data arrays exist DEEPLY to prevent "Cannot read properties of undefined (reading 'map')"
  // in AI-generated code that might be missing optional chaining.
  const safeData = useMemo(() => {
    if (!data) return { mainTitle: '', subTitle: '', stats: [], sections: [] };

    return {
      ...data,
      stats: Array.isArray(data.stats) ? data.stats : [],
      sections: Array.isArray(data.sections) 
        ? data.sections.map(section => {
            if (!section) return { title: '', items: [] }; // Handle sparse arrays
            return {
              ...section,
              // Recursive safety: Ensure 'items' is always an array
              items: Array.isArray(section.items) ? section.items : []
            } as UniversalSection;
          }) 
        : []
    } as UniversalContent;
  }, [data]);

  // Unified IDLE/Loading State
  if ((!data || Object.keys(data).length === 0) && isLoading) {
    return (
       <div className="h-full flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
           <div className="flex flex-col items-center gap-4">
             <div className="relative">
               <div className="w-12 h-12 border-2 border-indigo-500/30 rounded-full animate-[spin_3s_linear_infinite]"></div>
               <div className="absolute inset-0 w-12 h-12 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
             </div>
             <div className="text-center">
               <p className="font-mono text-xs text-indigo-400 font-bold tracking-[0.2em] animate-pulse">COMPILING STREAM</p>
               <p className="font-mono text-[10px] text-gray-500 mt-2">Synthesizing Custom View...</p>
             </div>
           </div>
       </div>
    );
  }

  // Fallback to Idle if not loading and no data
  if (!data || Object.keys(data).length === 0) {
    return <SystemIdleState />;
  }

  // Error Handling
  if (error) {
    // If we are currently loading, it's likely a transient syntax error (e.g., unterminated string)
    // So we show a loading indicator instead of an error.
    if (isLoading) {
      return (
        <div className="h-full flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <span className="animate-spin text-2xl">⚡</span>
            <span className="text-xs font-mono text-gray-500">Building Component...</span>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col items-center justify-center p-8 overflow-y-auto">
        <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-6 max-w-2xl w-full">
          <h3 className="text-red-400 font-bold mb-2">Compilation Error</h3>
          <pre className="font-mono text-xs text-red-200 overflow-auto whitespace-pre-wrap">
            {error}
          </pre>
        </div>
      </div>
    );
  }

  if (!Component) {
    return (
      <div className="h-full flex items-center justify-center">
        <span className="animate-pulse text-gray-500 font-mono">Compiling View...</span>
      </div>
    );
  }

  // Wrap in Error Boundary for runtime errors (rendering phase)
  return (
    <div className="h-full w-full overflow-y-auto custom-scrollbar relative">
      <ErrorBoundary>
         <Component data={safeData} isLoading={isLoading} />
      </ErrorBoundary>
    </div>
  );
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: string | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-8">
          <div className="bg-yellow-900/20 border border-yellow-500/50 rounded-lg p-6 max-w-2xl w-full">
             <h3 className="text-yellow-400 font-bold mb-2">Runtime Error</h3>
             <p className="text-yellow-200 text-sm">{this.state.error}</p>
             <p className="text-yellow-500/50 text-xs mt-2 italic">
               Tip: Use "Forge UI" again to regenerate this view with fixed code.
             </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
