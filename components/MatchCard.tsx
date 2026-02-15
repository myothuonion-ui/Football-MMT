import React from 'react';
import { UpcomingMatch } from '../types';
import { FootballIcon } from './icons/FootballIcon';

interface MatchCardProps {
  match: UpcomingMatch;
  onPredict: () => void;
  isLoading: boolean;
  isAnyLoading: boolean;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, onPredict, isLoading, isAnyLoading }) => {
  return (
    <div className="bg-gray-900 p-4 rounded-lg shadow-md flex items-center justify-between transition-all duration-300 border border-gray-700 hover:border-teal-500">
      <div className="flex items-center space-x-4">
        <FootballIcon className="w-8 h-8 text-gray-500" />
        <div className="font-semibold text-lg">
          <span className="text-white">{match.teamA}</span>
          <span className="text-gray-400 mx-2">vs</span>
          <span className="text-white">{match.teamB}</span>
        </div>
      </div>
      <button
        onClick={onPredict}
        disabled={isAnyLoading}
        className="bg-teal-600 hover:bg-teal-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-2 px-5 rounded-md transition-transform duration-200 transform hover:scale-105"
      >
        {isLoading ? 'ခွဲခြမ်းစိတ်ဖြာနေသည်...' : 'ခန့်မှန်းချက်'}
      </button>
    </div>
  );
};
