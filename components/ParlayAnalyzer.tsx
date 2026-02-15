import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { ParlayAnalysis, BetAnalysis } from '../types';
import { FootballIcon } from './icons/FootballIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface ParlayAnalyzerProps {
  analysis: ParlayAnalysis | null;
  isLoading: boolean;
  error: string | null;
}

const Loader: React.FC = () => (
  <div className="flex flex-col items-center justify-center space-y-4">
    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-500"></div>
    <p className="text-indigo-400">မောင်းကို ခွဲခြမ်းစိတ်ဖြာနေသည်...</p>
    <p className="text-sm text-gray-400">AI is analyzing your betting slip.</p>
  </div>
);

const InitialState: React.FC = () => (
  <div className="text-center">
    <FootballIcon className="w-24 h-24 mx-auto text-gray-700" />
    <h3 className="mt-4 text-2xl font-bold text-gray-500">Parlay Analysis Panel</h3>
    <p className="mt-2 text-gray-400">Upload an image of your parlay slip to get an AI-powered analysis.</p>
  </div>
);

const getAssessmentClass = (assessment: BetAnalysis['assessment']) => {
  switch (assessment) {
    case 'High Confidence':
      return 'text-green-400 bg-green-900/50';
    case 'Medium Risk':
      return 'text-yellow-400 bg-yellow-900/50';
    case 'Very Risky':
    case 'Consider Alternative':
      return 'text-red-400 bg-red-900/50';
    default:
      return 'text-gray-400 bg-gray-700/50';
  }
};


export const ParlayAnalyzer: React.FC<ParlayAnalyzerProps> = ({ analysis, isLoading, error }) => {
  const analysisRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveImage = async () => {
    if (!analysisRef.current || isSaving) return;
    setIsSaving(true);
    try {
      const dataUrl = await toPng(analysisRef.current, {
        cacheBust: true,
        backgroundColor: '#0f172a', // slate-900
        style: {
          borderRadius: '0px',
          padding: '1.5rem' // 24px, same as p-6
        }
      });
      const link = document.createElement('a');
      link.download = 'parlay-analysis.png';
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to save image', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return (
      <div className="text-center text-red-400 bg-red-900/50 p-6 rounded-lg">
        <h3 className="text-xl font-bold">Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!analysis) {
    return <InitialState />;
  }

  return (
    <div ref={analysisRef} className="bg-slate-800 p-6 rounded-2xl shadow-lg animate-fade-in space-y-6 w-full max-h-[80vh] overflow-y-auto">
      <div className="flex justify-center items-center relative border-b-2 border-indigo-700 pb-4">
        <h2 className="text-3xl font-bold text-center text-indigo-400">
          မောင်းဆန်းစစ်ချက် (Parlay Analysis)
        </h2>
        <button
          onClick={handleSaveImage}
          disabled={isSaving}
          className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white disabled:text-gray-600 disabled:cursor-not-allowed transition-colors p-2"
          title="Save as Photo"
          aria-label="Save as Photo"
        >
          {isSaving ? (
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-indigo-400"></div>
          ) : (
            <DownloadIcon className="w-6 h-6" />
          )}
        </button>
      </div>
      
      <div className="text-center bg-slate-900/50 p-4 rounded-lg">
        <p className="text-lg text-gray-400">နိုင်နိုင်ခြေခန့်မှန်းချက် (Overall Win Chance)</p>
        <p className="text-6xl font-extrabold text-indigo-300 my-2">{analysis.overallWinProbability}%</p>
         <div className="w-full bg-slate-700 rounded-full h-4">
          <div
            className="bg-gradient-to-r from-indigo-500 to-purple-400 h-4 rounded-full transition-width duration-500 ease-in-out"
            style={{ width: `${analysis.overallWinProbability}%` }}
          ></div>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-2xl font-semibold text-indigo-400 text-center">အသေးစိတ်သုံးသပ်ချက် (Bet-by-Bet Breakdown)</h3>
        {analysis.betsAnalysis.map((bet, index) => (
          <div key={index} className="bg-slate-900/60 p-4 rounded-lg border-l-4 border-indigo-500">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-grow">
                <p className="font-bold text-white">{bet.match}</p>
                <p className="text-indigo-300 text-lg">{bet.selection}</p>
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${getAssessmentClass(bet.assessment)}`}>
                {bet.assessment}
              </span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mt-2">{bet.reasoning}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          <div className="bg-green-900/30 p-4 rounded-lg">
              <h4 className="font-bold text-green-300 text-lg mb-2">ခိုင်မာမှုအရှိဆုံးပွဲများ (Strongest Bets)</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-300">
                {analysis.summary.strongestBets.map((bet, i) => <li key={i}>{bet}</li>)}
              </ul>
          </div>
          <div className="bg-red-900/30 p-4 rounded-lg">
              <h4 className="font-bold text-red-300 text-lg mb-2">ပြန်လည်စဉ်းစားသင့်သောပွဲများ (Riskiest Bets)</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-300">
                {analysis.summary.riskiestBets.map((bet, i) => <li key={i}>{bet}</li>)}
              </ul>
          </div>
      </div>

      <div>
        <h3 className="text-2xl font-semibold text-indigo-400 mb-3">အထွေထွေအကြံပြုချက် (Recommendations)</h3>
        <p className="text-gray-300 whitespace-pre-wrap leading-relaxed bg-slate-900/50 p-4 rounded-lg">
          {analysis.summary.recommendations}
        </p>
      </div>

       {analysis.sources && analysis.sources.length > 0 && (
        <div className="pt-4 border-t border-slate-700">
          <h4 className="text-lg font-semibold text-gray-400 mb-2">Data Sources</h4>
          <ul className="list-disc list-inside space-y-1">
            {analysis.sources.map((source, index) => (
              <li key={index} className="text-sm text-gray-300 truncate">
                <a 
                  href={source.web.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 hover:underline"
                  title={source.web.title || source.web.uri}
                >
                  {source.web.title || source.web.uri}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

    </div>
  );
};