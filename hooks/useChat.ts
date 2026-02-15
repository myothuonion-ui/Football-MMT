import { useState } from 'react';
import { Chat, ChatSession } from "@google/genai";
import { ChatMessage } from '../types';

export const useChat = () => {
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async (message: string, updateHistoryCallback?: (msgs: ChatMessage[]) => void): Promise<boolean> => {
    if (!chatSession || isLoading) return false;
    
    setIsLoading(true);
    // Create the base history including the new user message
    const baseHistory: ChatMessage[] = [...messages, { role: 'user', message }];
    
    // Optimistic update to show user message immediately
    setMessages(baseHistory);
    if (updateHistoryCallback) updateHistoryCallback(baseHistory);

    try {
      const stream = await chatSession.sendMessageStream({ message });
      let modelResponse = '';

      // Set initial placeholder for model response
      setMessages([...baseHistory, { role: 'model', message: '' } as ChatMessage]);

      for await (const chunk of stream) {
        let text = '';
        try {
            // Safely attempt to get text
            text = chunk.text || '';
        } catch (err) {
            console.warn("Chunk text access error:", err);
        }
        
        if (text) {
            modelResponse += text;
            // ROBUST UPDATE: Always reconstruct the full array based on 'baseHistory' + current 'modelResponse'.
            // This avoids index-based race conditions with functional state updates.
            setMessages([...baseHistory, { role: 'model', message: modelResponse } as ChatMessage]);
        }
      }
      
      // Final update to ensure consistency
      const finalHistory: ChatMessage[] = [...baseHistory, { role: 'model', message: modelResponse }];
      setMessages(finalHistory);
      if (updateHistoryCallback) updateHistoryCallback(finalHistory);
      
      return true;
    } catch (e) {
      console.error("Chat error", e);
      // On error, remove the placeholder if it was empty, or keep partial response
      setMessages(prev => {
         const lastMsg = prev[prev.length - 1];
         if (lastMsg && lastMsg.role === 'model' && !lastMsg.message) {
             return baseHistory; // Revert to state before model tried to reply
         }
         return prev;
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setChatSession(null);
    setMessages([]);
  };

  return {
    chatSession,
    setChatSession,
    messages,
    setMessages,
    isLoading,
    sendMessage,
    resetChat
  };
};