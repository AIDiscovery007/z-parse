import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { CustomView } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onViewCreated: (view: CustomView) => void;
}

export const ViewForgeModal: React.FC<Props> = ({ isOpen, onClose, onViewCreated }) => {
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        setImageBase64(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleForge = async () => {
    if (!name.trim() || (!prompt.trim() && !imageBase64)) return;
    
    setIsGenerating(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemInstruction = `
        You are an expert React and Tailwind CSS developer.
        Your task is to create a custom React component based on a user's description or reference image.
        
        DATA INTERFACE:
        The component receives a prop \`data\` (UniversalContent) and \`isLoading\` (boolean).
        \`\`\`typescript
        interface UniversalContent {
          contentMode?: 'standard' | 'tutorial' | 'comparison';
          mainTitle: string;
          subTitle: string;
          stats: { label: string, value: string, icon: string }[];
          sections: {
             type?: 'list' | 'code_block' | 'key_value_grid' | 'step_process' | 'react_component';
             title: string;
             summary?: string;
             componentCode?: string; // For react_component type
             props?: any; // For react_component type
             items: { 
                title: string, 
                description: string, 
                tag?: string, 
                icon?: string,
                codeLanguage?: string,
                comparisonValueA?: string,
                comparisonValueB?: string
             }[];
          }[];
        }
        \`\`\`
        
        REQUIREMENTS:
        1. Write a SINGLE Functional Component.
        2. Use Tailwind CSS for ALL styling. Make it look professional and creative.
        3. Do NOT use any external libraries. Use direct Emojis for icons (e.g. ⚡). DO NOT use Unicode escape sequences (e.g. \\u26A1) as they break the compiler.
        4. Do NOT include import statements. React is available in the global scope.
        5. Do NOT use 'export default' or 'export'.
        6. Assign your component to a const variable named \`CustomComponent\`.
        7. Do NOT include a return statement at the very end of the code block (the UI system handles this).
        8. CRITICAL: Handle empty/null data gracefully. You MUST use optional chaining for ALL arrays.
        9. The parent container handles scrolling, so your component can just flow naturally.
        10. The output must be PURE CODE (no markdown backticks). Do not wrap in \`\`\`javascript.
        11. CRITICAL: If you encounter a section with type 'react_component', you MUST render it using the provided <GenerativeSection /> component.
            - It is available in the scope (do not import it).
            - Usage: <GenerativeSection section={section} delayIndex={index} isStreaming={isLoading} isLast={index === (data.sections?.length || 0) - 1} />
        12. ANIMATIONS: Use 'animate-in fade-in slide-in-from-bottom-4' Tailwind classes.
        13. STREAMING STATE: If \`isLoading\` is true, you MUST render a visual indicator (e.g., a pulse) at the bottom.
        14. ROBUSTNESS: You MUST initialize arrays with empty brackets [] in your destructuring (e.g. \`const { items = [] } = section\`) or use ?. everywhere.
      `;

      const userMessageParts: any[] = [
        { text: `Create a React component (assigned to CustomComponent) that renders the provided data interface. Layout style: ${prompt}` }
      ];

      if (imageBase64) {
        userMessageParts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64
          }
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [{ role: 'user', parts: userMessageParts }],
        config: {
           systemInstruction: systemInstruction,
           temperature: 0.7,
        }
      });

      let code = response.text || '';
      
      // Cleanup markdown if present (despite instructions)
      code = code.replace(/```jsx/g, '').replace(/```javascript/g, '').replace(/```/g, '').trim();

      const newView: CustomView = {
        id: `custom-${Date.now()}`,
        name: name,
        code: code,
        icon: '⚡'
      };

      onViewCreated(newView);
      onClose();
    } catch (e) {
      console.error(e);
      alert('Failed to forge view. See console.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#1e1e2e] border border-gray-700 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        <div className="p-6 border-b border-gray-700/50 bg-[#181825]">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-2xl">⚒️</span> The UI Forge
          </h2>
          <p className="text-sm text-gray-400 mt-1">Generate a custom renderer using Gemini 2.5</p>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">View Name</label>
            <input 
              className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder="e.g., 'Newsletter Style', 'Data Dashboard'"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
             <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Visual Prompt / Requirements</label>
             <textarea 
               className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all h-24 resize-none"
               placeholder="Describe the layout (e.g., 'A dark minimalistic grid with neon accents') or paste a design concept..."
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
             />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Reference Image (Optional)</label>
            <div className="relative">
               <input 
                 type="file" 
                 accept="image/*"
                 onChange={handleImageUpload}
                 className="hidden" 
                 id="image-upload"
               />
               <label 
                 htmlFor="image-upload"
                 className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-700 rounded-lg hover:border-indigo-500 hover:bg-gray-800/50 cursor-pointer transition-all"
               >
                 {imageBase64 ? (
                   <span className="text-green-400 font-mono text-sm">✓ Image Loaded</span>
                 ) : (
                   <span className="text-gray-500 text-sm">Click to upload reference screenshot...</span>
                 )}
               </label>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-700/50 bg-[#181825] flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleForge}
            disabled={isGenerating || !name.trim()}
            className={`
              px-6 py-2 rounded-lg font-bold text-sm shadow-lg flex items-center gap-2
              ${isGenerating 
                ? 'bg-indigo-900/50 text-indigo-300 cursor-wait' 
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white'}
            `}
          >
            {isGenerating ? (
              <>
                <span className="animate-spin">⟳</span> Forging...
              </>
            ) : (
              <>
                <span>⚡</span> Forge UI
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};