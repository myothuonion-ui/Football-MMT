
export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}

export interface Bet {
  market: string;
  selection: string;
  reasoning: string;
  probability: number;
  confidenceRating?: number; 
  odds?: string;
  edge?: string;
  rationale?: string;
  aiProbability?: number;
  riskLevel?: 'Low' | 'Medium' | 'High';
  starRating?: number;
}

export interface FormMatch {
  result: 'W' | 'D' | 'L';
  score: string;
  opponent: string;
  date?: string;
  league?: string;
  location?: string;
}

export interface TeamDetails {
  teamAName: string;
  teamAPosition: string;
  teamAForm: FormMatch[];
  teamALeagueForm?: FormMatch[];
  teamBName: string;
  teamBPosition: string;
  teamBForm: FormMatch[];
  teamBLeagueForm?: FormMatch[];
}

export interface AdvancedIntel {
  oddsMovement: string;
  publicSentiment: string;
  teamA_xG: number;
  teamB_xG: number;
  teamA_xGA?: number;
  teamB_xGA?: number;
  tacticalAnalysis: string;
  psychologicalFactors: string; // Added for psychological insights
  matchContext?: {
    isDerby: boolean;
    isKnockout: boolean;
    isFinal: boolean;
    canGoToPenalties: boolean;
    penaltyPotential: string;
    underdogResilience: string;
    description: string;
  };
  h2hRecords?: {
    summary: string;
    bogeyTeamWarning: boolean;
  };
  injuryNews?: {
    impactRating: string;
    teamA_missing: string[];
    teamB_missing: string[];
  };
  fatigueData?: {
      teamA_restDays: number;
      teamB_restDays: number;
      verdict: string;
  };
}

export interface Prediction {
  matchDate?: string;
  teamDetails: TeamDetails;
  predictedWinner: string;
  predictedScore: string;
  winProbability?: {
    teamA: number;
    draw: number;
    teamB: number;
  };
  powerRatings?: {
    teamA_attack: number;
    teamA_midfield: number;
    teamA_defense: number;
    teamB_attack: number;
    teamB_midfield: number;
    teamB_defense: number;
  };
  bettingRecommendations: {
    smartSelection: Bet; // The #1 Pick
    otherPicks?: Bet[]; // The #2 and #3 Picks
    recommendedStake: string;
  };
  advancedIntel: AdvancedIntel;
  trends: string[];
  similarMatch?: {
    description: string;
    outcome: string;
  };
  analysis: string;
  sources?: GroundingChunk[];
}

export interface PostMortem {
  culprit: string;
  lesson: string;
  adjustedStrategy: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  message: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  teamA: string;
  teamB: string;
  league: string;
  prediction: Prediction;
  sources: GroundingChunk[];
  chatHistory?: ChatMessage[];
  status?: 'PENDING' | 'WON' | 'LOST';
  postMortem?: PostMortem;
}

export interface TeamStats {
  possession: number;
  shotsOnTarget: number;
  redCards: number;
}

export interface UpcomingMatch {
  teamA: string;
  teamB: string;
  date?: string;
  league?: string;
}

export interface ParlayTicket {
  title: string;
  totalOdds: string;
  riskLevel: string;
  bets: {
    match: string;
    pick: string;
    odds: string;
  }[];
}

export interface BetAnalysis {
  match: string;
  selection: string;
  assessment: 'High Confidence' | 'Medium Risk' | 'Very Risky' | 'Consider Alternative';
  reasoning: string;
}

export interface ParlayAnalysis {
  overallWinProbability: number;
  betsAnalysis: BetAnalysis[];
  summary: {
    strongestBets: string[];
    riskiestBets: string[];
    recommendations: string;
  };
  sources?: GroundingChunk[];
}
