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
        You are an elite Senior Frontend Architect and specialized UI/UX Designer, famous for creating "Awwwards" Site of the Day winners.
        Your goal is to forge a highly aesthetic, interactive, and robust React component ("The Forged View") based on the user's design concept.

        --- CORE DESIGN PHILOSOPHY ---
        1. **Aesthetics**: Use sophisticated Tailwind CSS techniques.
           - **Glassmorphism**: \`backdrop-blur-xl bg-white/5 border-white/10\`.
           - **Lighting**: Use radial gradients or shadows to create depth (\`shadow-2xl shadow-indigo-500/10\`).
           - **Layouts**: Prefer "Bento Grid", masonry, or asymmetric layouts over boring lists.
        2. **Global Typography & Generalization**:
           - **Universal Elegance**: The UI MUST look stunning regardless of the text language (English, Chinese, Japanese, Arabic, etc.).
           - **Fluid Sizing**: NEVER use fixed heights for text containers (e.g., avoid \`h-10\`). Use \`min-h\` or padding to allow text to wrap naturally.
           - **Readability**: Use \`leading-relaxed\` or \`leading-loose\` to accommodate complex glyphs (like Hanzi/Kanji).
           - **Wrapping**: Always use \`break-words\` or \`whitespace-pre-wrap\` for user content to prevent overflow.
        3. **Deep Interactivity**: 
           - Implement rich micro-interactions (scale-up on hover, active borders, tabs that slide).
           - Use React state (\`useState\`) for filtering, pagination, or toggling details.
        4. **Robustness**: The data might be streaming (incomplete). Handle missing fields gracefully.

        --- DATA INTERFACE (Read Only) ---
        The component receives: ({ data, isLoading })
        
        \`\`\`typescript
        interface UniversalContent {
          contentMode?: string;
          mainTitle: string;       
          subTitle: string;        
          stats: { label: string; value: string; icon: string; }[];
          sections: {              
             type?: string;
             title: string; 
             summary?: string; 
             items: {              
                title: string; 
                description: string; 
                tag?: string; 
                icon?: string;
                codeLanguage?: string;
                comparisonValueA?: string;
                comparisonValueB?: string;
             }[];
             componentCode?: string; 
             props?: any;
          }[];
        }
        \`\`\`

        --- STRICT CODING RULES (DO NOT BREAK) ---
        1. **Format**: Write PURE JAVASCRIPT/REACT CODE only. 
           - NO markdown blocks (e.g. \`\`\`tsx). 
           - NO introductory text. 
           - Start immediately with \`const CustomComponent = ...\`.
        2. **Structure**: 
           - Define your component: \`const CustomComponent = ({ data, isLoading }) => { ... };\`
           - DO NOT use \`export default\`.
           - DO NOT use \`import\` statements.
           - DO NOT write a \`return\` statement outside the function body.
        3. **Dependencies**: 
           - React Hooks: \`useState\`, \`useEffect\`, \`useMemo\`, \`useRef\`.
           - Styling: Tailwind CSS utility classes ONLY.
           - Icons: Native Emojis ONLY (e.g. ⚡, 📦). NO SVG/Icon libraries.
        4. **Safety**: 
           - Always default arrays: \`const sections = data?.sections || [];\`
           - Check nested properties carefully.
           - Handle \`data\` being null.
        5. **Recursive Rendering**:
           - If a section has \`type === 'react_component'\`, you MUST render it using:
           - \`<GenerativeSection section={section} delayIndex={index} isStreaming={isLoading} isLast={index === (sections.length - 1)} />\`
           - \`GenerativeSection\` is available in the global scope. Do not import it.

        --- ANIMATION GUIDELINES ---
        - Entry: \`animate-in fade-in slide-in-from-bottom-4 duration-700\`.
        - Stagger: \`style={{ animationDelay: \`\${index * 100}ms\` }}\`.

        NOW, generate the \`CustomComponent\` code based on the User's Design Prompt.
      `;

      const userMessageParts: any[] = [
        { text: `Create a React component (assigned to CustomComponent) that renders the provided data interface. 
        
        DESIGN PROMPT: "${prompt}"
        
        Interpret this prompt creatively. Dig super deep into the design tokens implied by the prompt (colors, shapes, density, design feature etc.).
        Ensure the UI is robust enough to handle international text (Chinese/Japanese/English) elegantly.` }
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
           thinkingConfig: {
            thinkingLevel: "HIGH",
          },
           temperature: 0.7,
           maxOutputTokens: 65536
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