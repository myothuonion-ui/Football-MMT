
import React, { useRef, useState, useEffect } from 'react';
import { SunIcon } from './icons/SunIcon';
import { MoonIcon } from './icons/MoonIcon';
import { ArrowPathIcon } from './icons/ArrowPathIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { ChartBarIcon } from './icons/ChartBarIcon';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { WeatherType } from '../hooks/useWeather';
import { CloudSnowIcon, CloudRainIcon, SunSolidIcon, ColdIcon } from './icons/WeatherIcons';
import { XMarkIcon } from './icons/XMarkIcon';

interface HeaderProps {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  activeTab: 'analyze' | 'notebook';
  setActiveTab: (tab: 'analyze' | 'notebook') => void;
  historyCount: number;
  onExport: () => void;
  onRestore: () => void;
  onOpenApiKeyModal: () => void;
  weather: WeatherType;
  setWeather: (w: WeatherType) => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  toggleTheme,
  activeTab,
  setActiveTab,
  historyCount,
  onExport,
  onRestore,
  onOpenApiKeyModal,
  weather,
  setWeather
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWeatherOpen, setIsWeatherOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const weatherRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (weatherRef.current && !weatherRef.current.contains(event.target as Node)) {
        setIsWeatherOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const WeatherIconDisplay = () => {
    switch(weather) {
      case 'snow': return <CloudSnowIcon className="w-5 h-5 text-white" />;
      case 'rain': return <CloudRainIcon className="w-5 h-5 text-blue-400" />;
      case 'sunny': return <SunSolidIcon className="w-5 h-5 text-yellow-400" />;
      case 'cold': return <ColdIcon className="w-5 h-5 text-cyan-400" />;
      default: return <CloudSnowIcon className="w-5 h-5 text-zinc-400" />;
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-sm border-b border-[var(--border-color)] transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between relative">
        <div className="flex items-center gap-2">
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-zinc-900 dark:text-white">
            <span className="text-primary">MT</span>Predictor
            <span className="text-[10px] ml-2 px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono align-middle">PRO</span>
          </h1>
        </div>

        <div className="flex items-center space-x-2 md:space-x-3">
          {/* Desktop Tabs */}
          <div className="hidden md:flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg mr-2">
            <button
              onClick={() => setActiveTab('analyze')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 active:scale-95 ${activeTab === 'analyze' ? 'bg-white dark:bg-zinc-600 text-black dark:text-white shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}`}
            >
              <ChartBarIcon className="w-4 h-4" /> Analyze
            </button>
            <button
              onClick={() => setActiveTab('notebook')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 active:scale-95 ${activeTab === 'notebook' ? 'bg-white dark:bg-zinc-600 text-black dark:text-white shadow-sm' : 'text-zinc-500 dark:text-zinc-400'}`}
            >
              <BookOpenIcon className="w-4 h-4" /> Notebook <span className="bg-primary/20 text-primary px-1.5 rounded-full text-[9px]">{historyCount}</span>
            </button>
          </div>

          {/* Weather Menu */}
          <div className="relative" ref={weatherRef}>
            <button 
              onClick={() => setIsWeatherOpen(!isWeatherOpen)} 
              className={`p-2 rounded-full transition-colors active:scale-90 ${weather !== 'normal' ? 'bg-indigo-600 shadow-glow' : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}
            >
               <WeatherIconDisplay />
            </button>
            {isWeatherOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#1e1e1e] rounded-xl shadow-2xl border border-gray-100 dark:border-[#333] z-50 overflow-hidden animate-fade-in origin-top-right backdrop-blur-xl">
                 <div className="p-1.5 space-y-1">
                    <button onClick={() => { setWeather('snow'); setIsWeatherOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                        <CloudSnowIcon className="w-4 h-4 text-blue-300" /> <span className="text-xs font-bold uppercase">Let it Snow</span>
                    </button>
                    <button onClick={() => { setWeather('rain'); setIsWeatherOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                        <CloudRainIcon className="w-4 h-4 text-blue-500" /> <span className="text-xs font-bold uppercase">Rain</span>
                    </button>
                    <button onClick={() => { setWeather('sunny'); setIsWeatherOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                        <SunSolidIcon className="w-4 h-4 text-yellow-500" /> <span className="text-xs font-bold uppercase">Sunny</span>
                    </button>
                    <button onClick={() => { setWeather('cold'); setIsWeatherOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                        <ColdIcon className="w-4 h-4 text-cyan-400" /> <span className="text-xs font-bold uppercase">Cold</span>
                    </button>
                    <div className="h-px bg-zinc-100 dark:bg-zinc-800 my-1"></div>
                    <button onClick={() => { setWeather('normal'); setIsWeatherOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                        <XMarkIcon className="w-4 h-4 text-red-500" /> <span className="text-xs font-bold uppercase text-red-500">Normal</span>
                    </button>
                 </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors active:scale-90">
            {theme === 'dark' ? <SunIcon className="w-5 h-5 text-yellow-400" /> : <MoonIcon className="w-5 h-5 text-indigo-600" />}
          </button>

          {/* Settings Menu */}
          <div className="relative" ref={menuRef}>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="w-9 h-9 flex items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800 transition-colors active:scale-90">
              <div className={`relative w-4 h-3.5 transition-transform duration-300 ease-in-out ${isMenuOpen ? 'rotate-180' : ''}`}>
                <span className={`absolute left-0 w-full h-0.5 bg-zinc-700 dark:bg-zinc-300 rounded-full transition-all duration-300 ${isMenuOpen ? 'top-1.5 rotate-45' : 'top-0 rotate-0'}`} />
                <span className={`absolute left-0 top-1.5 w-full h-0.5 bg-zinc-700 dark:bg-zinc-300 rounded-full transition-all duration-300 ${isMenuOpen ? 'rotate-90' : 'rotate-0'}`} />
                <span className={`absolute left-0 w-full h-0.5 bg-zinc-700 dark:bg-zinc-300 rounded-full transition-all duration-300 ${isMenuOpen ? 'top-1.5 -rotate-45' : 'top-3 rotate-0'}`} />
              </div>
            </button>
            {isMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#1e1e1e] rounded-xl shadow-2xl border border-gray-100 dark:border-[#333] z-50 overflow-hidden animate-fade-in origin-top-right backdrop-blur-xl">
                <div className="p-2 space-y-1">
                  <button onClick={() => { onExport(); setIsMenuOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors group">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400"><DownloadIcon className="w-4 h-4" /></div>
                    <div className="flex flex-col items-start"><span className="text-sm font-bold">Save Data</span></div>
                  </button>
                  <button onClick={() => { onRestore(); setIsMenuOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors group">
                    <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-400"><ArrowPathIcon className="w-4 h-4" /></div>
                    <div className="flex flex-col items-start"><span className="text-sm font-bold">Restore</span></div>
                  </button>
                  <button onClick={() => { onOpenApiKeyModal(); setIsMenuOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors group">
                    <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center text-orange-600 dark:text-orange-400">🔑</div>
                    <div className="flex flex-col items-start"><span className="text-sm font-bold">API Key</span></div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
