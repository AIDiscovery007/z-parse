
import { useState, useEffect, useRef } from 'react';
import * as React from 'react';

interface CompilerResult {
  Component: React.ComponentType<any> | null;
  error: string | null;
  isCompiling: boolean;
}

/**
 * A hook that takes a string of React code (likely streaming from AI),
 * debounces it, compiles it via Babel, and returns a usable React Component.
 */
export const useComponentCompiler = (code: string | undefined): CompilerResult => {
  const [Component, setComponent] = useState<React.ComponentType<any> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);
  
  // We use a ref to track the timeout so we can clear it on unmount or updates
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // 1. Reset if code is empty
    if (!code || !code.trim()) {
      setComponent(null);
      setError(null);
      setIsCompiling(false);
      return;
    }

    setIsCompiling(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    // 2. Debounce the compilation. 
    // Streaming code changes every ~50ms. Compiling that fast kills performance.
    // We wait for a pause (e.g., 600ms) or until the stream is likely finished.
    timeoutRef.current = setTimeout(() => {
      try {
        // Access Babel from window safely
        const babel = (window as any).Babel;
        if (!babel) {
          throw new Error("Babel compiler is not loaded. Check index.html.");
        }

        // 3. Transform JSX/ES6 to ES5
        // The AI generates code like: "const CustomComponent = ({ data }) => ...;"
        // We assume it assigns the component to 'CustomComponent'.
        // NOTE: We remove 'env' preset to avoid "Cannot read properties of undefined (reading 'environment')" errors
        // in some browser contexts. Modern browsers support ES6+, so we only need 'react' (JSX) transformation.
        // NOTE: We MUST remove 'retainLines: true'. It causes "Cannot read properties of undefined (reading 'temp')" 
        // in Babel Standalone when processing certain incomplete streaming code structures.
        const transformedResult = babel.transform(code, {
          presets: ['react'], 
          filename: 'generated.js', // Helps source maps if we had them
        });

        const transpiledCode = transformedResult.code;

        // 4. Intelligent Name Detection
        // Sometimes AI names the component 'FiveDynastiesTimeline' instead of 'CustomComponent'.
        // We scan the original code to find the intended PascalCase function/const name if CustomComponent isn't explicitly there.
        let componentName = 'CustomComponent';
        
        const hasCustomComponent = /const\s+CustomComponent\s*=|function\s+CustomComponent\s*\(/.test(code);
        
        if (!hasCustomComponent) {
            // Regex to find the first PascalCase identifier being assigned or defined
            // Matches: const MyComponent = ... or function MyComponent(...)
            const nameMatch = code.match(/(?:const|function)\s+([A-Z][a-zA-Z0-9_]*)/);
            if (nameMatch && nameMatch[1]) {
                componentName = nameMatch[1];
                // console.debug(`[Compiler] 'CustomComponent' not found. Auto-detected main component: '${componentName}'`);
            }
        }

        // 5. Create the Factory Function
        // We wrap the code in a function that returns the component.
        // We inject 'React' into its scope.
        // We dynamically return the detected component name.
        const createComponent = new Function('React', `${transpiledCode}\nreturn ${componentName};`);

        // 6. Instantiate the Component
        const GeneratedComponent = createComponent(React);

        if (!GeneratedComponent) {
          throw new Error(`Code executed successfully, but '${componentName}' was undefined. Verify the component is assigned to a variable.`);
        }

        setComponent(() => GeneratedComponent);
        setError(null);
      } catch (err: any) {
        // Syntax errors are expected while the AI is still typing.
        // We capture them but the UI might choose to display a "Loading..." state instead of an error
        // if the stream is still active.
        setError(err.message || "Syntax Error");
      } finally {
        setIsCompiling(false);
      }
    }, 600); 

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [code]);

  return { Component, error, isCompiling };
};
