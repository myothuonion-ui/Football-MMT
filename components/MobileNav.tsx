import React from 'react';
import { ChartBarIcon } from './icons/ChartBarIcon';
import { BookOpenIcon } from './icons/BookOpenIcon';

interface MobileNavProps {
  activeTab: 'analyze' | 'notebook';
  setActiveTab: (tab: 'analyze' | 'notebook') => void;
  historyCount: number;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeTab, setActiveTab, historyCount }) => {
  return (
    <nav className="md:hidden fixed top-16 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-b border-[var(--border-color)] h-12 flex items-center px-4 gap-4 overflow-x-auto">
      <button
        onClick={() => setActiveTab('analyze')}
        className={`flex-1 flex items-center justify-center gap-2 h-full text-xs font-bold uppercase tracking-wider relative ${activeTab === 'analyze' ? 'text-primary' : 'text-zinc-700 dark:text-zinc-500'}`}
      >
        <ChartBarIcon className="w-4 h-4" /> Analysis
        {activeTab === 'analyze' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full shadow-[0_0_10px_rgba(0,229,255,0.5)]"></div>}
      </button>
      <button
        onClick={() => setActiveTab('notebook')}
        className={`flex-1 flex items-center justify-center gap-2 h-full text-xs font-bold uppercase tracking-wider relative ${activeTab === 'notebook' ? 'text-primary' : 'text-zinc-700 dark:text-zinc-500'}`}
      >
        <BookOpenIcon className="w-4 h-4" /> Notebook
        <span className="bg-zinc-800 text-white px-1.5 py-0.5 rounded-full text-[9px] ml-1">{historyCount}</span>
        {activeTab === 'notebook' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full shadow-[0_0_10px_rgba(0,229,255,0.5)]"></div>}
      </button>
    </nav>
  );
};