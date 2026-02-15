import { useState, useEffect } from 'react';
import { HistoryItem, ChatMessage, PostMortem } from '../types';

export const useHistory = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [notebookChatHistory, setNotebookChatHistory] = useState<ChatMessage[]>([]);
  const [showSavedToast, setShowSavedToast] = useState(false);

  // Load from LocalStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('football-prediction-history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) { console.error("Failed to parse history", e); }
    }

    const savedNotebookChat = localStorage.getItem('mt-notebook-chat-history');
    if (savedNotebookChat) {
      try {
        setNotebookChatHistory(JSON.parse(savedNotebookChat));
      } catch (e) { console.error("Failed to parse notebook chat history", e); }
    }
  }, []);

  // Save Notebook Chat
  useEffect(() => {
    if (notebookChatHistory.length > 0) {
      localStorage.setItem('mt-notebook-chat-history', JSON.stringify(notebookChatHistory));
    }
  }, [notebookChatHistory]);

  const updateHistoryStorage = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem('football-prediction-history', JSON.stringify(newHistory));
  };

  const savePrediction = (item: HistoryItem) => {
    const updatedHistory = [item, ...history];
    updateHistoryStorage(updatedHistory);
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  const updateStatus = (id: string, status: 'WON' | 'LOST', postMortem?: PostMortem) => {
    const updatedHistory = history.map(item => {
      if (item.id === id) {
        return { ...item, status, postMortem };
      }
      return item;
    });
    updateHistoryStorage(updatedHistory);
  };

  const updateChatInHistory = (id: string, newChatHistory: ChatMessage[]) => {
    const updatedHistory = history.map(item => {
      if (item.id === id) {
        return { ...item, chatHistory: newChatHistory };
      }
      return item;
    });
    updateHistoryStorage(updatedHistory);
  };

  const deleteItem = (id: string) => {
    const updatedHistory = history.filter(item => item.id !== id);
    updateHistoryStorage(updatedHistory);
  };

  const handleExport = () => {
    const backupData = {
      version: "2.0",
      timestamp: Date.now(),
      history: history,
      notebookChatHistory: notebookChatHistory
    };

    const dataStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mt-predictor-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (importedData: any) => {
    let newHistoryItems: HistoryItem[] = [];
    let newNotebookChat: ChatMessage[] = [];

    if (Array.isArray(importedData)) {
        newHistoryItems = importedData;
    } else if (importedData && typeof importedData === 'object') {
        if (importedData.history) newHistoryItems = importedData.history;
        if (importedData.notebookChatHistory) newNotebookChat = importedData.notebookChatHistory;
    }

    const currentIds = new Set(history.map(h => h.id));
    const newItems = newHistoryItems.filter(h => !currentIds.has(h.id));
    const mergedHistory = [...newItems, ...history].sort((a, b) => b.timestamp - a.timestamp);

    updateHistoryStorage(mergedHistory);

    if (newNotebookChat.length > 0) {
        setNotebookChatHistory(newNotebookChat);
        localStorage.setItem('mt-notebook-chat-history', JSON.stringify(newNotebookChat));
    }
    
    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  return {
    history,
    notebookChatHistory,
    setNotebookChatHistory,
    showSavedToast,
    savePrediction,
    updateStatus,
    updateChatInHistory,
    deleteItem,
    handleExport,
    handleImport
  };
};