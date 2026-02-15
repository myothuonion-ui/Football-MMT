
import { useState, useRef } from 'react';
import { getMatchPrediction } from '../services/geminiService';
import { Prediction, HistoryItem, ChatMessage, GroundingChunk } from '../types';

export const usePrediction = () => {
  const [teamA, setTeamA] = useState('');
  const [teamB, setTeamB] = useState('');
  const [league, setLeague] = useState('Other/International');
  
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const makePrediction = async (
    history: HistoryItem[], 
    notebookChatHistory: ChatMessage[]
  ): Promise<{ prediction: Prediction, sources: GroundingChunk[] } | null> => {
    
    if (!teamA.trim() || !teamB.trim()) {
      setError("Please enter both team names.");
      return null;
    }

    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    setPrediction(null);

    // Retrieve Key directly from storage to avoid state sync issues
    const storedKey = localStorage.getItem('mt_custom_api_key');

    try {
      const result = await getMatchPrediction(
        teamA, 
        teamB, 
        league, 
        history, 
        notebookChatHistory, 
        controller.signal,
        storedKey || undefined // Pass key explicitly
      );
      
      setPrediction({ ...result.prediction, sources: result.sources });
      return result;
    } catch (e: any) {
      if (e.message === 'Aborted') {
          console.log("Request cancelled");
          return null;
      }
      
      let errMsg = "စနစ်ချို့ယွင်းချက် ဖြစ်ပေါ်နေပါသည်။ ပြန်လည်ကြိုးစားပါ။";
      if (e.message) {
          if (e.message.includes('429') || e.message.includes('quota')) {
             errMsg = "Gemini AI အသုံးပြုမှု ပမာဏ ပြည့်သွားပါပြီ။ API Key အသစ်ပြောင်းပါ။";
          } else if (e.message.includes('permission denied') || e.message.includes('403')) {
             errMsg = "API Key မှားယွင်းနေပါသည်။ (Permission Denied). ကျေးဇူးပြု၍ Key အသစ်ပြန်ထည့်ပါ။";
          } else if (e.message.includes('Key')) {
             errMsg = "API Key အသုံးပြုခွင့် မရှိပါ။ Setting တွင် Key အသစ်ထည့်ပါ။";
          }
      }
      setError(errMsg);
      return null;
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const resetPrediction = () => {
    setTeamA('');
    setTeamB('');
    setPrediction(null);
    setError(null);
  };

  const loadFromHistory = (item: HistoryItem) => {
    setTeamA(item.teamA);
    setTeamB(item.teamB);
    setLeague(item.league);
    setPrediction({ ...item.prediction, sources: item.sources });
    setError(null);
  };

  return {
    teamA, setTeamA,
    teamB, setTeamB,
    league, setLeague,
    prediction, setPrediction,
    isLoading,
    error, setError,
    makePrediction,
    resetPrediction,
    loadFromHistory
  };
};
