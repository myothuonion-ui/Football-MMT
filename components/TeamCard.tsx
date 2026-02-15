
import React from 'react';
import { TEAMS } from '../constants';
import { TeamStats } from '../types';
import { StatInput } from './StatInput';

interface TeamCardProps {
  teamName: string;
  onTeamChange: (team: string) => void;
  teamStats: TeamStats;
  onStatsChange: (stats: TeamStats) => void;
  score: number;
  onScoreChange: (score: number) => void;
  title: string;
}

export const TeamCard: React.FC<TeamCardProps> = ({
  teamName,
  onTeamChange,
  teamStats,
  onStatsChange,
  score,
  onScoreChange,
  title,
}) => {
  return (
    <div className="bg-gray-800 p-6 rounded-2xl shadow-lg space-y-6">
      <h3 className="text-xl font-bold text-center text-teal-400">{title}</h3>
      <div className="space-y-4">
        <div>
          <label htmlFor={`${title}-team-select`} className="block text-sm font-medium text-gray-400 mb-2">
            Select Team
          </label>
          <select
            id={`${title}-team-select`}
            value={teamName}
            onChange={(e) => onTeamChange(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {TEAMS.map((team) => (
              <option key={team} value={team}>{team}</option>
            ))}
          </select>
        </div>
        <div>
           <label htmlFor={`${title}-score`} className="block text-sm font-medium text-gray-400 mb-2">
            Current Score
          </label>
          <input
            type="number"
            id={`${title}-score`}
            min="0"
            max="20"
            value={score}
            onChange={(e) => onScoreChange(parseInt(e.target.value, 10) || 0)}
            className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <StatInput
          label="Possession"
          value={teamStats.possession}
          onChange={(v) => onStatsChange({ ...teamStats, possession: v })}
          unit="%"
        />
        <StatInput
          label="Shots on Target"
          value={teamStats.shotsOnTarget}
          onChange={(v) => onStatsChange({ ...teamStats, shotsOnTarget: v })}
          max={50}
        />
        <StatInput
          label="Red Cards"
          value={teamStats.redCards}
          onChange={(v) => onStatsChange({ ...teamStats, redCards: v })}
          max={5}
        />
      </div>
    </div>
  );
};
