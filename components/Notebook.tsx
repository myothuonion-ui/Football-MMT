
import React, { useState, useEffect, useRef } from 'react';
import { HistoryItem, PostMortem, ChatMessage } from '../types';
import { generatePostMortem } from '../services/geminiService';
import { TrashIcon } from './icons/TrashIcon';
import { ArchiveBoxIcon } from './icons/ArchiveBoxIcon';
import { FootballIcon } from './icons/FootballIcon';
import { ChatInterface } from './ChatInterface';
import { CheckIcon } from './icons/CheckIcon';
import { XMarkIcon } from './icons/XMarkIcon';

interface NotebookProps {
  history: HistoryItem[];
  onDelete: (id: string, e: React.MouseEvent) => void;
  onUpdateStatus: (id: string, status: 'WON' | 'LOST', postMortem?: PostMortem) => void;
  onSelect: (item: HistoryItem) => void;
  onImport: (items: HistoryItem[]) => void;
  showChat: boolean;
  notebookChat: {
      history: ChatMessage[];
      isLoading: boolean;
      onSendMessage: (msg: string) => Promise<boolean> | void; 
      onClearChat?: () => void;
  }
}

export const Notebook: React.FC<NotebookProps> = ({ history, onDelete, onUpdateStatus, onSelect, showChat, notebookChat }) => {
  const [activeTab, setActiveTab] = useState<'active' | 'archive'>('active');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [scoreInput, setScoreInput] = useState('');
  
  const [isChatExpanded, setIsChatExpanded] = useState(false);

  const activeBets = history.filter(h => !h.status || h.status === 'PENDING');
  const archivedBets = history.filter(h => h.status === 'WON' || h.status === 'LOST');

  const completedBets = history.filter(h => h.status === 'WON' || h.status === 'LOST');
  const wonBets = history.filter(h => h.status === 'WON');
  const lostBets = history.filter(h => h.status === 'LOST');
  const winRate = completedBets.length > 0 ? Math.round((wonBets.length / completedBets.length) * 100) : 0;

  let statusColor = "text-red-500";
  if (winRate >= 70) statusColor = "text-emerald-500";
  else if (winRate >= 50) statusColor = "text-amber-500";

  const handleLossAnalysis = async (item: HistoryItem) => {
    if (!scoreInput.trim()) return;
    setProcessingId(item.id);
    const storedKey = localStorage.getItem('mt_custom_api_key');

    try {
        const result = await generatePostMortem(
            item.prediction, 
            scoreInput, 
            item.teamA, 
            item.teamB, 
            storedKey || undefined
        );
        onUpdateStatus(item.id, 'LOST', result);
        setAnalyzingId(null);
        setProcessingId(null);
        setScoreInput('');
    } catch (e) {
        console.error(e);
        setProcessingId(null);
        alert("Error analyzing loss. Check API Key.");
    }
  };

  const renderItem = (item: HistoryItem) => {
    const isAnalyzing = analyzingId === item.id;
    const isProcessing = processingId === item.id;
    const date = new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    
    // Switch to SMART BET for display
    // Support current 'smartSelection' and legacy 'smartBet'/'safestBet'
    const recs = item.prediction.bettingRecommendations;
    const legacyRecs = recs as any;
    const smartBet = recs.smartSelection || legacyRecs.smartBet || legacyRecs.safestBet;
    
    const selection = smartBet?.selection || "Unknown";
    const odds = smartBet?.odds;
    const prob = smartBet?.probability;

    return (
        <div key={item.id} className="group relative bg-white dark:bg-[#18181b] rounded-lg border border-zinc-200 dark:border-zinc-800/60 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
            
            <div 
                onClick={() => onSelect(item)} 
                className="p-3 cursor-pointer flex flex-col gap-2 relative z-10"
            >
                <div className="flex justify-between items-center opacity-50">
                    <span className="text-[9px] font-black uppercase tracking-wider">{item.league}</span>
                    <span className="text-[9px] font-mono">{date}</span>
                </div>

                <div className="flex justify-between items-center">
                    <div className="flex flex-col gap-0.5">
                        <div className="text-sm font-bold text-zinc-800 dark:text-zinc-100 leading-tight">
                            {item.teamA}
                        </div>
                        <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">VS</div>
                        <div className="text-sm font-bold text-zinc-800 dark:text-zinc-100 leading-tight">
                            {item.teamB}
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                        {/* THE SMART BET BADGE (Neon Blue) */}
                        <div className="bg-primary text-black text-[10px] font-black px-2.5 py-1.5 rounded-md uppercase tracking-wide shadow-sm">
                            {selection}
                        </div>
                        <div className="flex items-center gap-1.5">
                            {odds && <span className="text-[10px] font-black text-primary">{odds}</span>}
                            <span className="text-[9px] font-bold text-zinc-400">{prob}% Confidence</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-3 pb-2 pt-0 flex justify-between items-center relative z-20">
                 <button 
                    onClick={(e) => onDelete(item.id, e)}
                    className="text-zinc-300 hover:text-red-500 transition-colors p-1"
                    title="Delete"
                >
                    <TrashIcon className="w-3.5 h-3.5" />
                </button>

                {activeTab === 'active' && (!item.status || item.status === 'PENDING') && !isAnalyzing && (
                    <div className="flex gap-2">
                        <button 
                            onClick={(e) => { e.stopPropagation(); onUpdateStatus(item.id, 'WON'); }}
                            className="flex items-center gap-1 text-[9px] font-black text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-md border border-emerald-100 dark:border-emerald-800/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
                        >
                            <CheckIcon className="w-3 h-3" /> WON
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); setAnalyzingId(item.id); }}
                            className="flex items-center gap-1 text-[9px] font-black text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-md border border-red-100 dark:border-red-800/50 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                        >
                            <XMarkIcon className="w-3 h-3" /> LOST
                        </button>
                    </div>
                )}

                {item.status === 'WON' && (
                    <span className="text-[9px] font-black text-emerald-500 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/10 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                        <CheckIcon className="w-3 h-3" /> WON
                    </span>
                )}
                {item.status === 'LOST' && (
                    <span className="text-[9px] font-black text-red-500 flex items-center gap-1 bg-red-50 dark:bg-red-900/10 px-2 py-0.5 rounded-full border border-red-100 dark:border-red-900/30">
                        <XMarkIcon className="w-3 h-3" /> LOST
                    </span>
                )}
            </div>

            {isAnalyzing && (
                <div className="absolute inset-0 bg-white/95 dark:bg-[#18181b]/95 z-30 flex items-center justify-center p-4 animate-fade-in">
                    <div className="w-full flex gap-2 items-center">
                        <span className="text-[10px] font-bold text-red-500 uppercase whitespace-nowrap">Result:</span>
                        <input 
                            type="text" 
                            placeholder="e.g. 1-2"
                            value={scoreInput}
                            onChange={(e) => setScoreInput(e.target.value)}
                            disabled={isProcessing}
                            className="w-full px-2 py-1.5 text-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded focus:outline-none focus:border-red-500 text-center"
                            autoFocus
                        />
                        <button 
                            onClick={() => handleLossAnalysis(item)}
                            disabled={isProcessing}
                            className="px-3 py-1.5 bg-red-500 text-white text-[10px] font-bold rounded uppercase tracking-wider min-w-[50px]"
                        >
                            {isProcessing ? "..." : "Save"}
                        </button>
                        <button 
                            onClick={() => { setAnalyzingId(null); setScoreInput(''); }}
                            className="p-1.5 text-zinc-400 hover:text-zinc-600"
                        >
                            <XMarkIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
            
            {item.status === 'LOST' && item.postMortem && (
                <div className="px-3 py-2 bg-red-50/50 dark:bg-red-900/5 border-t border-red-100 dark:border-red-900/10">
                    <div className="max-h-[60px] overflow-y-auto custom-scrollbar">
                        <p className="text-[9px] text-red-600/80 dark:text-red-400/80 italic leading-relaxed text-justify">
                            "{item.postMortem.culprit}"
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto px-2 pb-20 animate-fade-in">
      <div className="mb-6 bg-white dark:bg-[#18181b] border border-indigo-100 dark:border-indigo-900/30 rounded-xl shadow-sm dark:shadow-none overflow-hidden">
          <div 
             onClick={() => setIsChatExpanded(!isChatExpanded)}
             className="flex items-center justify-between p-4 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
              <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm shadow-lg text-white">🤖</div>
                  <div>
                      <h3 className="text-xs font-black uppercase text-indigo-900 dark:text-indigo-300 tracking-wide">AI Betting Strategist</h3>
                      <p className="text-[9px] text-zinc-500">Click to chat about parlays & strategy</p>
                  </div>
              </div>
              <svg 
                 className={`w-5 h-5 text-indigo-400 transition-transform duration-300 ${isChatExpanded ? 'rotate-180' : ''}`} 
                 fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
          </div>
          
          <div 
            className={`grid transition-[grid-template-rows] duration-300 ease-out ${isChatExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            style={{ willChange: 'grid-template-rows' }}
          >
              <div className="overflow-hidden">
                  <div className="p-4 pt-0 border-t border-indigo-50 dark:border-indigo-900/30">
                      <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
                        <ChatInterface 
                            history={notebookChat.history}
                            isLoading={notebookChat.isLoading}
                            onSendMessage={notebookChat.onSendMessage as any}
                            onClear={notebookChat.onClearChat}
                        />
                      </div>

                      <div className="mt-3 pt-3 border-t border-dashed border-indigo-100 dark:border-indigo-900/30">
                          <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar">
                              {["မောင်း ၃ ပွဲ တွဲပေး", "မောင်း ၅ ပွဲ တွဲပေး", "ဘော်ဒီ အကြိုက်ဆုံး?", "မနေ့က ဘာလို့ရှုံးလဲ?"].map((prompt, i) => (
                                  <button 
                                    key={i}
                                    onClick={() => notebookChat.onSendMessage(prompt)}
                                    className="whitespace-nowrap px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-[9px] font-bold rounded-md border border-indigo-100 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors text-indigo-600 dark:text-indigo-300 uppercase tracking-wide"
                                  >
                                    {prompt}
                                  </button>
                              ))}
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      <div className="flex items-center justify-between mb-4 px-1">
           <div className="flex items-center gap-3">
                <div className="flex flex-col">
                    <span className="text-[9px] font-bold text-zinc-400 uppercase">Win Rate</span>
                    <span className={`text-sm font-black ${statusColor}`}>{winRate}%</span>
                </div>
                <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-700"></div>
                <div className="flex gap-3 text-[10px]">
                    <div className="flex gap-1 items-center">
                        <span className="text-zinc-400 font-bold uppercase">W</span>
                        <span className="font-bold text-emerald-500">{wonBets.length}</span>
                    </div>
                    <div className="flex gap-1 items-center">
                        <span className="text-zinc-400 font-bold uppercase">L</span>
                        <span className="font-bold text-red-500">{lostBets.length}</span>
                    </div>
                </div>
           </div>
           
           <div className="flex bg-zinc-200 dark:bg-zinc-800 p-0.5 rounded-lg">
              <button
                onClick={() => setActiveTab('active')}
                className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wide transition-all ${
                    activeTab === 'active' 
                    ? 'bg-white dark:bg-zinc-600 text-black dark:text-white shadow-sm' 
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                 Active
              </button>
              <button
                onClick={() => setActiveTab('archive')}
                className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wide transition-all ${
                    activeTab === 'archive' 
                    ? 'bg-white dark:bg-zinc-600 text-black dark:text-white shadow-sm' 
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                 Archive
              </button>
           </div>
      </div>

      <div className="space-y-2.5">
        {(activeTab === 'active' ? activeBets : archivedBets).map(renderItem)}
        
        {activeTab === 'active' && activeBets.length === 0 && (
             <div className="text-center py-12 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-lg bg-zinc-50/50 dark:bg-zinc-900/20">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase">No Active Bets</p>
                 <p className="text-[9px] text-zinc-300 mt-1">Start analyzing matches to populate this list.</p>
             </div>
        )}
        {activeTab === 'archive' && archivedBets.length === 0 && (
             <div className="text-center py-12 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-lg bg-zinc-50/50 dark:bg-zinc-900/20">
                 <p className="text-[10px] font-bold text-zinc-400 uppercase">Archive Empty</p>
             </div>
        )}
      </div>
    </div>
  );
};
