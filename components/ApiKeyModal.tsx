import React, { useState, useEffect } from 'react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (key: string) => void;
  initialKey?: string;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onSave, initialKey = '' }) => {
  const [apiKey, setApiKey] = useState(initialKey);

  useEffect(() => {
    setApiKey(initialKey);
  }, [initialKey]);

  const handleSave = () => {
    onSave(apiKey);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white dark:bg-[#18181b] rounded-2xl shadow-2xl w-full max-w-md p-6 border border-zinc-200 dark:border-zinc-800">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-3 border border-orange-500/20">
            <span className="text-2xl">🔑</span>
          </div>
          <h3 className="text-lg font-black text-zinc-900 dark:text-white">API KEY SETUP</h3>
        </div>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Paste your API Key..."
          className="w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-black/50 border border-zinc-300 dark:border-zinc-700 focus:ring-2 focus:ring-primary outline-none text-zinc-900 dark:text-white font-mono text-sm mb-6"
        />
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-primary text-black hover:brightness-110 shadow-lg shadow-primary/20"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};