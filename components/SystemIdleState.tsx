import React from 'react';

export const SystemIdleState: React.FC = () => {
  return (
    <div className="h-full flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md p-8 rounded-2xl border border-gray-800 bg-gray-900/30 backdrop-blur-sm flex flex-col items-center text-center gap-4 animate-in fade-in zoom-in-95 duration-500">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-ping"></div>
          <div className="relative flex items-center justify-center w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-700 shadow-xl">
             <span className="text-3xl filter drop-shadow-lg">✨</span>
          </div>
        </div>
        <div>
           <h3 className="text-gray-200 font-medium">System Ready</h3>
           <p className="text-gray-500 text-sm mt-1">Enter a prompt above to begin structural analysis.</p>
        </div>
      </div>
    </div>
  );
};