
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ParlayTicket } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface ChatInterfaceProps {
  history: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (message: string) => Promise<boolean>;
  theme?: string;
  onClear?: () => void;
}

// Visual Component for Parlay JSON - HARDENED AGAINST CRASHES
const ParlayCard: React.FC<{ data: ParlayTicket }> = ({ data }) => {
    // Safety check: Ensure data exists
    if (!data) return <div className="text-xs text-red-400">Invalid Ticket Data</div>;

    // Safety check: If bets is missing or not an array, default to empty
    const bets = Array.isArray(data.bets) ? data.bets : [];

    return (
        <div className="my-2 bg-white dark:bg-zinc-900 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 overflow-hidden shadow-lg transform transition-all hover:scale-[1.02]">
            {/* Header: Ticket Style */}
            <div className="bg-yellow-400 dark:bg-amber-500 p-3 flex justify-between items-center relative">
                <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-white dark:bg-[#1e1e1e] rounded-full z-10"></div>
                <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-white dark:bg-[#1e1e1e] rounded-full z-10"></div>
                
                <h4 className="text-black font-black text-xs uppercase tracking-widest">{data.title || "PARLAY TICKET"}</h4>
                <div className="bg-black/20 px-2 py-0.5 rounded text-[10px] font-bold text-black uppercase">
                    Risk: {data.riskLevel || "N/A"}
                </div>
            </div>

            <div className="p-4 space-y-3">
                {bets.length > 0 ? (
                    bets.map((bet, idx) => {
                        // Double safety check inside map
                        if (!bet) return null;
                        return (
                            <div key={idx} className="flex justify-between items-center border-b border-dashed border-zinc-200 dark:border-zinc-800 pb-2 last:border-0 last:pb-0">
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{bet.match || "Match"}</span>
                                    <span className="text-[10px] text-zinc-500 font-medium uppercase">{bet.pick || "-"}</span>
                                </div>
                                <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">{bet.odds || "-"}</span>
                            </div>
                        );
                    })
                ) : (
                    <div className="text-xs text-zinc-400 italic text-center py-2">Details parsing...</div>
                )}
            </div>

            <div className="bg-zinc-100 dark:bg-zinc-800 p-3 flex justify-between items-center border-t border-zinc-200 dark:border-zinc-700">
                <span className="text-[10px] font-bold text-zinc-400 uppercase">Total Odds</span>
                <span className="text-xl font-black text-zinc-900 dark:text-white font-mono">{data.totalOdds || "-"}</span>
            </div>
        </div>
    );
};

const ChatInterfaceComponent: React.FC<ChatInterfaceProps> = ({ history, isLoading, onSendMessage, onClear }) => {
  const [input, setInput] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const messageToSend = input.trim();
    setTimeout(scrollToBottom, 100);

    const success = await onSendMessage(messageToSend);

    if (success) {
      setInput('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    } else {
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  // PARSER: Checks for ```json-parlay OR ```json blocks
  const renderMessageContent = (text: string) => {
      // 1. Critical Type Check
      if (typeof text !== 'string') {
          return null; 
      }
      
      // 2. Empty Check
      if (!text.trim()) return null;

      try {
          // 3. Safe Parsing with Flexible Regex (accepts json or json-parlay)
          const parts = text.split(/(```(?:json-parlay|json)[\s\S]*?```)/g);
          
          return parts.map((part, index) => {
              if (part.startsWith('```')) {
                  try {
                      const jsonStr = part.replace(/^```(json-parlay|json)?/, '').replace(/```$/, '').trim();
                      const data: any = JSON.parse(jsonStr);
                      
                      // Check if it's a ParlayTicket structure (has bets array)
                      if (data && Array.isArray(data.bets)) {
                          return <ParlayCard key={index} data={data as ParlayTicket} />;
                      } else {
                           // If it's just regular JSON code, render as code block
                           return (
                             <pre key={index} className="bg-zinc-900 text-zinc-300 p-3 rounded-lg text-xs overflow-x-auto my-2 font-mono">
                               {jsonStr}
                             </pre>
                           );
                      }
                  } catch (e) {
                      // If JSON parse fails, maybe it's still streaming or incomplete, render as text for now
                      return <code key={index} className="text-xs text-zinc-500 block p-2 bg-zinc-100 dark:bg-zinc-800 rounded">...</code>;
                  }
              }
              if (!part.trim()) return null;
              return <p key={index} className="whitespace-pre-wrap">{part}</p>;
          });
      } catch (e) {
          // 4. Fallback if regex fails completely
          return <p className="whitespace-pre-wrap">{text}</p>;
      }
  };

  return (
    <div className="mt-6 pt-4 w-full border-t border-zinc-100 dark:border-zinc-800/50">
      <div className="flex justify-between items-center mb-3 px-2">
           <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 font-mono opacity-70">AI Strategy Assistant</h3>
           {onClear && (
               <button onClick={onClear} className="text-zinc-400 hover:text-red-500 transition-colors p-1" title="Clear Chat History">
                   <TrashIcon className="w-3.5 h-3.5" />
               </button>
           )}
      </div>
      
      <div 
        ref={chatContainerRef}
        className="p-3 rounded-xl h-72 overflow-y-auto flex flex-col space-y-3 border bg-zinc-50 border-zinc-200 dark:bg-zinc-900/30 dark:border-zinc-800/50 custom-scrollbar"
      >
        {history.map((msg, index) => {
            // Extra safety: Check if msg exists
            if (!msg) return null;
            
            return (
              <div key={index} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] px-3 py-2 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white font-medium rounded-br-none'
                    : 'bg-white text-zinc-700 border border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700 rounded-bl-none'
                }`}>
                  {renderMessageContent(msg.message)}
                </div>
              </div>
            );
        })}
        
        {isLoading && history.length > 0 && history[history.length - 1]?.role === 'user' && (
           <div className="flex justify-start">
             <div className="px-4 py-3 rounded-2xl rounded-bl-none flex items-center space-x-1 bg-white border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
                <div className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.3s] bg-zinc-400 dark:bg-zinc-500"></div>
                <div className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.15s] bg-zinc-400 dark:bg-zinc-500"></div>
                <div className="w-1.5 h-1.5 rounded-full animate-bounce bg-zinc-400 dark:bg-zinc-500"></div>
             </div>
           </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex items-end gap-2 pl-1 relative">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask for a parlay..."
          rows={1}
          className="flex-grow rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all bg-white border border-zinc-300 text-black placeholder-zinc-400 dark:bg-zinc-950 dark:border-zinc-800 dark:text-white dark:placeholder-zinc-600 resize-none min-h-[44px] max-h-[120px]"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="h-[44px] font-bold px-4 rounded-xl transition-all text-xs bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:scale-100 shadow-lg shadow-indigo-500/20 whitespace-nowrap"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export const ChatInterface = React.memo(ChatInterfaceComponent);
