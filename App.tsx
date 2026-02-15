
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { LEAGUES } from './constants';
import { setGeminiApiKey, formatHistoryForAI } from './services/geminiService';
import { HistoryItem } from './types';
import { PredictionDisplay } from './components/PredictionDisplay';
import { ChatInterface } from './components/ChatInterface';
import { Notebook } from './components/Notebook';
import { CheckIcon } from './components/icons/CheckIcon';
import { WeatherEffect } from './components/WeatherEffect';

// COMPONENTS
import { Header } from './components/Header';
import { MobileNav } from './components/MobileNav';
import { ApiKeyModal } from './components/ApiKeyModal';

// CUSTOM HOOKS
import { useTheme } from './hooks/useTheme';
import { useHistory } from './hooks/useHistory';
import { usePrediction } from './hooks/usePrediction';
import { useChat } from './hooks/useChat';
import { useWeather } from './hooks/useWeather';

const App: React.FC = () => {
  // --- 1. THEME & NAVIGATION ---
  const { theme, toggleTheme } = useTheme();
  const { weather, changeWeather } = useWeather();
  const [activeTab, setActiveTab] = useState<'analyze' | 'notebook'>('analyze');
  const [isLeagueDropdownOpen, setIsLeagueDropdownOpen] = useState(false);
  const leagueDropdownRef = useRef<HTMLDivElement>(null);

  // --- 2. CORE LOGIC HOOKS ---
  const { 
    history, notebookChatHistory, setNotebookChatHistory, showSavedToast, 
    savePrediction, updateStatus, updateChatInHistory, deleteItem, handleExport, handleImport 
  } = useHistory();

  const {
    teamA, setTeamA, teamB, setTeamB, league, setLeague,
    prediction, setPrediction, isLoading, error, setError,
    makePrediction, resetPrediction, loadFromHistory
  } = usePrediction();

  // Two separate chat instances
  const analyzeChat = useChat();
  const notebookChat = useChat();

  // --- 3. LOCAL STATE ---
  const [currentPredictionId, setCurrentPredictionId] = useState<string | null>(null);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- 4. EFFECTS ---

  // Load API Key
  useEffect(() => {
    const savedKey = localStorage.getItem('mt_custom_api_key');
    if (savedKey) {
        setCustomApiKey(savedKey);
        setGeminiApiKey(savedKey);
    }
  }, []);

  // Initialize Notebook Chat on Tab Change OR History Change (Live Context Injection)
  useEffect(() => {
    if (activeTab === 'notebook') {
        initializeNotebookChat();
    }
  }, [activeTab, history]); 

  // Click Outside Dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
        if (leagueDropdownRef.current && !leagueDropdownRef.current.contains(event.target as Node)) {
            setIsLeagueDropdownOpen(false);
        }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  // --- 5. HELPER FUNCTIONS ---

  const initializeNotebookChat = () => {
    try {
        const currentKey = localStorage.getItem('mt_custom_api_key') || process.env.API_KEY as string;
        const ai = new GoogleGenAI({ apiKey: currentKey });
        
        const historyContext = formatHistoryForAI(history);
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        const formatDateShort = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        
        const todayStr = formatDateShort(today);
        const yesterdayStr = formatDateShort(yesterday);
        
        const systemInstruction = `
            You are "MT Coach" (The Professor), a serious and expert Football Betting Strategist for a Myanmar audience.
            
            *** PERSONA & TONE (CRITICAL) ***
            - You are NOT a casual friend. You are a cold, calculated, professional analyst.
            - Use "ခင်ဗျာ" (Kham-byar) politely but maintain authority. 
            - Do not use casual slang like "အကိုကြီး", "ဘော်ဒါ". Use professional terms.
            - Your analysis must be based on logic, data, and probability, not luck.

            ${historyContext}

            *** STRICT DATE CONTEXT ***
            TODAY IS: ${todayStr}
            YESTERDAY WAS: ${yesterdayStr}
            
            *** CRITICAL FILTERING RULE ***
            1. If the user asks about "Yesterday" (မနေ့က), you MUST ONLY look for matches that start with [${yesterdayStr}]. 
            2. If a match starts with any other date (e.g. [11 Dec] when yesterday was [12 Dec]), you MUST NOT mention it.
            3. DO NOT summarize the whole notebook unless asked for "All History".

            *** PARLAYS (မောင်း) GENERATION RULES ***
            If the user asks for a Parlay (Mix Parlay / မောင်း), you MUST output the response in TWO parts:
            1. A brief Burmese explanation of why you chose these teams.
            2. A STRICT JSON BLOCK for the UI to render the ticket.

            *** REQUIRED JSON FORMAT FOR PARLAYS ***
            You MUST wrap the JSON in \`\`\`json-parlay
            {
              "title": "5-FOLD ACCUMULATOR",
              "riskLevel": "Medium",
              "totalOdds": "12.50",
              "bets": [
                { "match": "Arsenal vs Chelsea", "pick": "Over 2.5 Goals", "odds": "1.80" },
                { "match": "Man Utd vs Liverpool", "pick": "Liverpool -0.5", "odds": "2.10" }
              ]
            }
            \`\`\`
            
            *** LANGUAGE ***
            Strictly Burmese (ဗမာစာ).
        `;

        // SANITIZE HISTORY: Filter out empty messages to prevent API errors
        const geminiHistory = notebookChatHistory
            .filter(msg => msg.message && msg.message.trim() !== '')
            .map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.message }]
            }));

        // UPGRADED TO GEMINI 3 PRO PREVIEW FOR BETTER REASONING
        const newChat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            history: geminiHistory, 
            config: { 
                systemInstruction,
                tools: [{ googleSearch: {} }]
            }
        });
        
        notebookChat.setChatSession(newChat);
        
        // Sync local chat UI state only if needed
        if (notebookChatHistory.length > 0 && notebookChat.messages.length === 0) {
             notebookChat.setMessages(notebookChatHistory);
        }
    } catch (e) {
        console.error("Failed to init notebook chat", e);
    }
  };

  const handleClearNotebookChat = () => {
      setNotebookChatHistory([]);
      notebookChat.resetChat();
      setTimeout(() => initializeNotebookChat(), 100);
  };

  const handleRunPrediction = async () => {
    analyzeChat.resetChat();
    setCurrentPredictionId(null);
    
    const result = await makePrediction(history, notebookChatHistory);
    
    if (result) {
      const currentKey = localStorage.getItem('mt_custom_api_key') || process.env.API_KEY as string;
      const ai = new GoogleGenAI({ apiKey: currentKey });
      
      // UPGRADED TO GEMINI 3 PRO PREVIEW
      const newChat = ai.chats.create({
          model: 'gemini-3-pro-preview',
          history: [
              { role: 'user', parts: [{ text: `Analyze ${teamA} vs ${teamB}` }] },
              { role: 'model', parts: [{ text: `Prediction: ${result.prediction.predictedWinner}, Score: ${result.prediction.predictedScore}` }] }
          ],
          config: {
              systemInstruction: `You are a helpful football betting assistant for a Burmese audience. Always answer in Burmese. Use Google Search to get up-to-date news.`,
              tools: [{ googleSearch: {} }]
          }
      });
      analyzeChat.setChatSession(newChat);
    }
  };

  const handleManualSave = () => {
    if (!prediction || currentPredictionId) return;
    const newId = Date.now().toString();
    const newItem: HistoryItem = {
      id: newId,
      timestamp: Date.now(),
      teamA, teamB, league,
      prediction,
      sources: prediction.sources || [],
      chatHistory: analyzeChat.messages,
      status: 'PENDING'
    };
    savePrediction(newItem);
    setCurrentPredictionId(newId);
  };

  const handleLoadHistoryItem = async (item: HistoryItem) => {
    loadFromHistory(item);
    setCurrentPredictionId(item.id);
    setActiveTab('analyze');
    analyzeChat.setMessages(item.chatHistory || []);
    
    try {
        const currentKey = localStorage.getItem('mt_custom_api_key') || process.env.API_KEY as string;
        const ai = new GoogleGenAI({ apiKey: currentKey });
        
        let historyForGemini = [];
        if (item.chatHistory && item.chatHistory.length > 0) {
             historyForGemini = item.chatHistory
                .filter(msg => msg.message && msg.message.trim() !== '')
                .map(msg => ({
                    role: msg.role === 'user' ? 'user' : 'model',
                    parts: [{ text: msg.message }]
                }));
        } else {
             historyForGemini = [
                { role: 'user', parts: [{ text: `Analyze ${item.teamA} vs ${item.teamB}` }] },
                { role: 'model', parts: [{ text: `Prediction: ${item.prediction.predictedWinner}, Score: ${item.prediction.predictedScore}` }] }
             ];
        }

        // UPGRADED TO GEMINI 3 PRO PREVIEW
        const newChat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            history: historyForGemini,
            config: {
                systemInstruction: `You are a helpful football betting assistant for a Burmese audience. Always answer in Burmese. Use Google Search to get up-to-date news.`,
                tools: [{ googleSearch: {} }]
            }
        });
        analyzeChat.setChatSession(newChat);
    } catch (e) {
        console.error("Failed to restore chat session", e);
    }
  };

  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteItem(id);
    if (currentPredictionId === id) {
        resetPrediction();
        analyzeChat.resetChat();
        setCurrentPredictionId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSaveApiKey = (key: string) => {
    const cleanKey = key.replace(/[\s\n\r]/g, '');
    if (cleanKey.length > 20) {
        setGeminiApiKey(cleanKey);
        setCustomApiKey(cleanKey);
        localStorage.setItem('mt_custom_api_key', cleanKey);
        setIsApiKeyModalOpen(false);
        setError(null);
        if (teamA && teamB) handleRunPrediction();
    } else {
        alert("Invalid API Key");
    }
  };

  const triggerFileInput = () => { fileInputRef.current?.click(); };
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
          try { handleImport(JSON.parse(ev.target?.result as string)); }
          catch (err) { alert("Failed to parse file"); }
      };
      reader.readAsText(file);
      e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-background text-text transition-colors duration-0 font-sans selection:bg-primary selection:text-black relative overflow-x-hidden">
      
      {/* SIMPLIFIED BACKGROUND - Better Performance */}
      <div 
        className="fixed inset-0 z-[1] pointer-events-none bg-zinc-100 dark:bg-[#09090b]"
      ></div>

      {/* WEATHER EFFECTS OVERLAY */}
      <WeatherEffect weather={weather} />

      <Header 
        theme={theme}
        toggleTheme={toggleTheme}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        historyCount={history.length}
        onExport={handleExport}
        onRestore={triggerFileInput}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        weather={weather}
        setWeather={changeWeather}
      />

      <MobileNav 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        historyCount={history.length} 
      />

      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)} 
        onSave={handleSaveApiKey}
        initialKey={customApiKey}
      />

      <input type="file" ref={fileInputRef} onChange={onFileChange} className="hidden" accept=".json" />
      {showSavedToast && (<div className="fixed top-32 left-1/2 -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full shadow-xl z-[60] flex items-center gap-2 animate-fade-in"><CheckIcon className="w-5 h-5" /><span className="font-bold">Successfully Saved!</span></div>)}

      <main className="pt-32 pb-12 px-4 max-w-4xl mx-auto min-h-[calc(100vh-64px)] relative z-10">
        {/* TAB: ANALYZE */}
        <div className={activeTab === 'analyze' ? 'block' : 'hidden'}>
            {!prediction && (
                <div className="animate-fade-in space-y-8">
                    <div className="text-center space-y-2 mb-10 relative">
                        {customApiKey && (
                            <div className="absolute top-0 right-0 md:right-10 transform -translate-y-full mb-2">
                                <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full border border-emerald-500/20 font-bold uppercase tracking-wider flex items-center gap-1 glass-border">
                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                    KEY ACTIVE: ...{customApiKey.slice(-4)}
                                </span>
                            </div>
                        )}
                        <h2 className="font-display tracking-tight leading-tight">
                            <span className="text-zinc-500 dark:text-zinc-400 font-bold text-sm tracking-widest uppercase">PRO-LEVEL</span><br />
                            <span className="text-2xl md:text-2xl font-black text-zinc-700 dark:text-white">FOOTBALL INTELLIGENCE</span>
                        </h2>
                    </div>
                    <div className="card-3d max-w-lg mx-auto p-6 md:p-8 rounded-2xl bg-white dark:bg-[#1e1e1e] glass-border">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">League Context</label>
                                <div className="relative" ref={leagueDropdownRef}>
                                    <button onClick={() => setIsLeagueDropdownOpen(!isLeagueDropdownOpen)} className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 font-bold text-sm focus:ring-2 focus:ring-primary outline-none cursor-pointer text-zinc-800 dark:text-zinc-200 flex justify-between items-center transition-all">
                                        <span>{league}</span>
                                        <svg className={`w-5 h-5 text-zinc-500 transition-transform duration-300 ${isLeagueDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"></path></svg>
                                    </button>
                                    {isLeagueDropdownOpen && (
                                        <div className="absolute z-50 w-full mt-2 rounded-xl overflow-hidden shadow-2xl animate-fade-in bg-white/80 dark:bg-black/90 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 max-h-60 overflow-y-auto custom-scrollbar">
                                            {LEAGUES.map((l) => (
                                                <button key={l} onClick={() => { setLeague(l); setIsLeagueDropdownOpen(false); }} className={`w-full text-left px-4 py-3 text-sm font-bold transition-colors ${league === l ? 'bg-primary/20 text-primary' : 'text-zinc-800 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'}`}>{l}</button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Home Team</label>
                                <input type="text" value={teamA} onChange={(e) => setTeamA(e.target.value)} placeholder="e.g. Arsenal" className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 font-bold text-lg focus:ring-2 focus:ring-primary outline-none text-zinc-900 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Away Team</label>
                                <input type="text" value={teamB} onChange={(e) => setTeamB(e.target.value)} placeholder="e.g. Liverpool" className="w-full bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 font-bold text-lg focus:ring-2 focus:ring-primary outline-none text-zinc-900 dark:text-white" />
                            </div>
                            <button onClick={handleRunPrediction} disabled={isLoading} className={`w-full py-4 rounded-xl font-black text-sm uppercase tracking-widest transition-all transform active:scale-95 btn-3d mt-4 ${isLoading ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed' : 'bg-primary text-black hover:brightness-110 shadow-lg shadow-primary/20'}`}>
                                {isLoading ? "Analyzing..." : "Start Analysis"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isLoading && (
                <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
                     <div className="blackhole-container"><div className="blackhole-core"></div><div className="blackhole-disk"></div><div className="planet p1"></div><div className="planet p2"></div></div>
                     <div className="mt-8 text-center space-y-2"><h3 className="text-xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500 animate-pulse text-glow">GEMINI 3 PRO IS THINKING</h3></div>
                </div>
            )}

            {!isLoading && prediction && (
                <div className="animate-fade-in">
                   <div className="mb-6">
                       <button onClick={() => { resetPrediction(); analyzeChat.resetChat(); setCurrentPredictionId(null); }} className="w-full mb-8 group relative flex items-center justify-center gap-3 px-6 py-4 bg-white dark:bg-[#18181b] border-2 border-zinc-100 dark:border-zinc-800 rounded-2xl hover:border-primary dark:hover:border-primary transition-all duration-300 shadow-sm hover:shadow-primary/20 active:scale-[0.98] glass-border">
                           <div className="bg-zinc-100 dark:bg-zinc-800 p-2 rounded-full group-hover:bg-primary group-hover:text-black transition-colors duration-300">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" /></svg>
                           </div>
                           <span className="font-black text-zinc-700 dark:text-zinc-200 text-sm uppercase tracking-widest group-hover:text-primary transition-colors">New Analysis</span>
                       </button>
                       <PredictionDisplay 
                          prediction={prediction} 
                          isLoading={isLoading} 
                          error={error} 
                          teamA={teamA} 
                          teamB={teamB} 
                          theme={theme} 
                          onSave={handleManualSave} 
                          isSaved={!!currentPredictionId} 
                          onRetry={handleRunPrediction} 
                          onChangeKey={() => setIsApiKeyModalOpen(true)}
                       />
                   </div>
                   {analyzeChat.chatSession && (
                       <div className="max-w-3xl mx-auto px-2 md:px-0 pb-10">
                           <ChatInterface 
                              history={analyzeChat.messages} 
                              isLoading={analyzeChat.isLoading} 
                              onSendMessage={(msg) => analyzeChat.sendMessage(msg, (msgs) => {
                               if (currentPredictionId) updateChatInHistory(currentPredictionId, msgs);
                              })} 
                           />
                       </div>
                   )}
                </div>
            )}
        </div>

        {/* TAB: NOTEBOOK */}
        <div className={activeTab === 'notebook' ? 'block' : 'hidden'}>
            <Notebook 
                history={history}
                onDelete={handleDeleteHistory}
                onUpdateStatus={updateStatus}
                onSelect={handleLoadHistoryItem}
                onImport={handleImport}
                showChat={activeTab === 'notebook'} 
                notebookChat={{
                    history: notebookChat.messages,
                    isLoading: notebookChat.isLoading,
                    onSendMessage: (msg) => notebookChat.sendMessage(msg, setNotebookChatHistory),
                    onClearChat: handleClearNotebookChat
                }}
            />
        </div>
      </main>
    </div>
  );
};

export default App;
