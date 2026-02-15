
import { GoogleGenAI } from "@google/genai";
import { Prediction, GroundingChunk, PostMortem, HistoryItem, ChatMessage } from "../types";

let customApiKey: string | null = null;

export const setGeminiApiKey = (key: string) => {
  customApiKey = key;
};

const extractJson = (text: string) => {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : text;
};

const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short'
  });
};

export const formatHistoryForAI = (history: HistoryItem[]): string => {
  if (history.length === 0) return "User's Betting Notebook is empty.";

  const active = history.filter(h => !h.status || h.status === 'PENDING');
  const won = history.filter(h => h.status === 'WON');
  const lost = history.filter(h => h.status === 'LOST');

  const getSelection = (h: HistoryItem) => {
      if (h.prediction.bettingRecommendations.smartSelection) {
          return h.prediction.bettingRecommendations.smartSelection.selection;
      }
      return (h.prediction.bettingRecommendations as any).safestBet?.selection || "Unknown";
  };

  const formatItem = (h: HistoryItem) => 
    ` - [${formatDate(h.timestamp)}] ${h.teamA} vs ${h.teamB}: Picked "${getSelection(h)}"`;

  const formatLostItem = (h: HistoryItem) => 
    ` - [${formatDate(h.timestamp)}] ${h.teamA} vs ${h.teamB}: LOST. Reasoning was: "${h.postMortem?.culprit || 'Unknown'}"`;

  return `
USER'S BETTING NOTEBOOK:
SECTION 1: ACTIVE BET SLIP (Current Pending Bets)
${active.length > 0 ? active.map(formatItem).join('\n') : "No active bets."}

SECTION 2: ARCHIVED RESULTS (Past Performance)
WON Bets:
${won.length > 0 ? won.map(formatItem).join('\n') : "No wins recorded yet."}

LOST Bets (Learn from these errors):
${lost.length > 0 ? lost.map(formatLostItem).join('\n') : "No losses recorded yet."}
`;
};

export const getMatchPrediction = async (
  teamA: string, 
  teamB: string, 
  league: string,
  history: HistoryItem[],
  chatHistory: ChatMessage[],
  signal?: AbortSignal,
  apiKey?: string
): Promise<{ prediction: Prediction, sources: GroundingChunk[] }> => {
  
  // ALWAYS favor the passed apiKey from the UI first, then module level, then env
  const keyToUse = apiKey || customApiKey || process.env.API_KEY;
  if (!keyToUse) throw new Error("API Key is missing. Please add it in settings.");

  const keySuffix = keyToUse.slice(-4);
  console.log(`[MT Predictor] PRO Call Initializing with Key: ...${keySuffix}`);

  // Create a FRESH instance to ensure no cached keys are used
  const ai = new GoogleGenAI({ apiKey: keyToUse });
  
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const currentYear = new Date().getFullYear();
  
  const previousChatContext = chatHistory.length > 0 
    ? `USER'S PREVIOUS CHAT CONTEXT (FROM AI STRATEGIST):\n${chatHistory.map(m => `${m.role.toUpperCase()}: ${m.message}`).join('\n')}\n\nCRITICAL INSTRUCTION: The user has discussed the above topics with you. You MUST incorporate these specific insights, teams, or strategies into your final Burmese analysis below.`
    : "No previous chat context.";

  const systemInstruction = `
    You are "MT Sharpshooter", a world-class football analyst for a Myanmar audience.

    *** URGENT PERFORMANCE REVIEW ***
    User feedback: "I am skeptical of your single choice. Give me OPTIONS."
    
    *** THE NEW "TOP 3 SMART BETS" ALGORITHM (STRICTLY FOLLOW THIS) ***
    To satisfy the user, you must scan ALL markets and return the **TOP 3** most probable outcomes (Odds > 1.37).

    1. **FILTER: ODDS > 1.37**
       - Ignore ANY selection with odds lower than 1.37 (Decimal).

    2. **SCAN & SORT:**
       - Analyze Body, Over/Under, BTTS, Double Chance.
       - Select the 3 safest bets.
       - **Rank #1 (Gold):** Highest Probability (The main smartSelection).
       - **Rank #2 (Silver):** Second highest probability.
       - **Rank #3 (Bronze):** Third highest probability.

    *** ZERO TOLERANCE FOR DATA HALLUCINATIONS ***
    1. **TRUST SEARCH ONLY:** You MUST ignore your internal training data regarding match results. 
    2. **VERIFY FORM:** When filling 'teamForm', strictly transcribe the search results.
    3. **TODAY'S DATE:** It is ${today}. Ensure all match data is relevant to this date.

    *** STRICT LANGUAGE REQUIREMENT: BURMESE ONLY ***
    All explanations, analysis, reasoning, trends, and descriptions MUST be written in **Burmese (Myanmar Unicode)**.

    *** MANDATORY BURMESE ANALYSIS STYLE ***
    The 'analysis' field MUST be a **General Overview (ယေဘူယျသုံးသပ်ချက်)** written as a **SINGLE, CONTINUOUS BURMESE PARAGRAPH**.
    - 🚫 NO LISTS.
    - ✅ Explain WHY the Smart Bet was chosen over the Body win.
    - **CONTENT GUIDE:** Context -> Tactics -> **Why this Specific Market (Over/Handicap/Body) was chosen** -> Conclusion.

    *** DATA REQUIREMENTS ***
    - **teamForm**: Exactly last 10 matches (All Competitions).
    - **teamLeagueForm**: Exactly last 5 matches (Specific League).
    - Result: 'W', 'D', 'L'. Score: 'x-x'.
  `;

  const prompt = `
    CURRENT DATE: ${today}
    TARGET MATCH: ${teamA} (Team A) vs ${teamB} (Team B) in ${league}.
    ${previousChatContext}

    *** MANDATORY SEARCH EXECUTION (DO NOT SKIP) ***
    Perform these searches to get the EXACT DATA:
    1. "${teamA} full match results list last 15 matches ${currentYear} flashscore"
    2. "${teamB} full match results list last 15 matches ${currentYear} flashscore"
    3. "${teamA} vs ${teamB} h2h results last 5 matches"
    4. "${teamA} vs ${teamB} official lineups injuries ${today}"
    5. "${teamA} vs ${teamB} betting odds prediction over under stats"

    **CRITICAL DATA EXTRACTION STEP:**
    - Look at the search results.
    - Manually verify the last 10 scores for ${teamA} and ${teamB}.
    - If the team won 3-0, input "W" and "3-0".

    GENERATE JSON (Ensure all text values are in BURMESE):
    {
      "matchDate": "DD MMM",
      "teamDetails": {
        "teamAName": "${teamA}",
        "teamAPosition": "Current League Rank",
        "teamAForm": [ 
          { "result": "W/D/L", "score": "X-X", "opponent": "Name", "league": "Comp Name" },
          ... (Fill exactly 10 matches based on SEARCH RESULTS)
        ],
        "teamALeagueForm": [
          { "result": "W/D/L", "score": "X-X", "opponent": "Name", "date": "DD MMM" },
          ... (Fill exactly 5 matches from this specific league)
        ],
        "teamBName": "${teamB}",
        "teamBPosition": "Current League Rank",
        "teamBForm": [
          { "result": "W/D/L", "score": "X-X", "opponent": "Name", "league": "Comp Name" },
          ... (Fill exactly 10 matches based on SEARCH RESULTS)
        ],
        "teamBLeagueForm": [
          { "result": "W/D/L", "score": "X-X", "opponent": "Name", "date": "DD MMM" },
           ... (Fill exactly 5 matches from this specific league)
        ]
      },
      "predictedWinner": "...",
      "predictedScore": "Team A Score - Team B Score",
      "winProbability": { "teamA": 0, "draw": 0, "teamB": 0 },
      "bettingRecommendations": {
        "smartSelection": { 
            "market": "Safest Market (Rank #1)", 
            "selection": "Selection Name", 
            "reasoning": "Reasoning in Burmese", 
            "odds": "1.xx (>1.37)",
            "probability": 85
        },
        "otherPicks": [
            {
               "market": "Second Safest Market (Rank #2)", 
               "selection": "Selection Name", 
               "reasoning": "Brief Reasoning", 
               "odds": "1.xx",
               "probability": 75
            },
            {
               "market": "Third Safest Market (Rank #3)", 
               "selection": "Selection Name", 
               "reasoning": "Brief Reasoning", 
               "odds": "1.xx",
               "probability": 65
            }
        ],
        "recommendedStake": "Low/Medium/High"
      },
      "advancedIntel": {
        "oddsMovement": "BURMESE analysis of Sharp Money vs Public",
        "publicSentiment": "BURMESE description",
        "teamA_xG": 0.0, "teamB_xG": 0.0,
        "teamA_xGA": 0.0, "teamB_xGA": 0.0,
        "tacticalAnalysis": "BURMESE analysis including Set Pieces/Aerial data.",
        "psychologicalFactors": "BURMESE analysis of Motivation Gap.",
        "matchContext": { 
            "description": "BURMESE description of Match Type", 
            "isDerby": false, 
            "isKnockout": true/false, 
            "isFinal": true/false,
            "underdogResilience": "BURMESE description",
            "penaltyPotential": "BURMESE likelihood"
        },
        "h2hRecords": { "summary": "BURMESE Summary", "bogeyTeamWarning": false },
        "injuryNews": { "impactRating": "High/Low", "teamA_missing": [], "teamB_missing": [] },
        "fatigueData": { "teamA_restDays": 0, "teamB_restDays": 0, "verdict": "BURMESE Verdict" }
      },
      "trends": ["Trend 1 in BURMESE", "Trend 2 in BURMESE"],
      "similarMatch": { "description": "BURMESE description of a historical match", "outcome": "The result" },
      "analysis": "A single, cohesive, flowing BURMESE paragraph. Explain clearly why the Smart Bet was chosen (e.g. 'Since Team A defense is leaking, Over 2.5 is safer than Team B Win')."
    }
  `;

  // --- ROBUST FALLBACK LOGIC ---
  const callAI = async (primaryModel: string, budget: number) => {
      
      const primaryConfig: any = {
          temperature: 0.1, 
          responseMimeType: 'application/json',
          systemInstruction: systemInstruction,
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingBudget: budget } 
      };

      try {
          // 1. Attempt Primary Model (Gemini 3 Pro)
          console.log(`[MT Predictor] Attempting Primary Model: ${primaryModel} with budget ${budget}`);
          return await ai.models.generateContent({
              model: primaryModel,
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              config: primaryConfig
          });
      } catch (e: any) {
          const errorMsg = e.message || "";
          
          // Check for Permission Denied (403) or Not Found (404 - sometimes for preview models)
          if (errorMsg.includes('403') || errorMsg.includes('permission denied') || errorMsg.includes('404')) {
              console.warn(`[MT Predictor] ${primaryModel} failed (Permission/NotFound). Switching to fallback...`);
              
              // 2. Fallback to Gemini 3 Flash Preview (Supports Thinking)
              const fallbackModel = 'gemini-3-flash-preview';
              try {
                 console.log(`[MT Predictor] Attempting Fallback Model: ${fallbackModel}`);
                 // Reduce thinking budget for flash model (Max ~24k, using 16k for safety)
                 const fallbackConfig = { ...primaryConfig, thinkingConfig: { thinkingBudget: 16000 } };
                 
                 return await ai.models.generateContent({
                    model: fallbackModel,
                    contents: [{ role: 'user', parts: [{ text: prompt }] }],
                    config: fallbackConfig
                 });
              } catch (fallbackError: any) {
                 console.warn(`[MT Predictor] Fallback thinking model failed. Switching to Standard Mode...`);
                 
                 // 3. Last Resort: Gemini 3 Flash Preview (Thinking Disabled)
                 return await ai.models.generateContent({
                    model: 'gemini-3-flash-preview',
                    contents: [{ role: 'user', parts: [{ text: prompt }] }],
                    config: {
                        temperature: 0.1,
                        responseMimeType: 'application/json',
                        systemInstruction: systemInstruction,
                        tools: [{ googleSearch: {} }]
                        // No thinkingConfig here
                    }
                 });
              }
          }
          
          // Re-throw if it's a Quota error (429) or something else
          if (errorMsg.includes('429') || errorMsg.includes('quota')) {
              const quotaError = new Error(`Quota exceeded for Key (...${keySuffix}). If this is a new Pro Key, please check if Billing is enabled in Google Cloud.`);
              (quotaError as any).isQuota = true;
              throw quotaError;
          }
          
          throw e; // Unknown error, bubble up
      }
  };

  try {
      // Attempt with Gemini 3 Pro (MAX Budget) first
      const response = await callAI('gemini-3-pro-preview', 32768);
      const responseText = response.text;
      if (!responseText) throw new Error("No response from AI");
      
      const cleanJson = extractJson(responseText);
      const data = JSON.parse(cleanJson);
      return {
        prediction: data,
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      };
  } catch (e: any) {
      if (e.isQuota) throw e;
      throw new Error(`API Error (Key ...${keySuffix}): ${e.message}. (Check: Is API enabled? Is Key valid?)`);
  }
};

export const generatePostMortem = async (
  prediction: Prediction, 
  actualScore: string, 
  teamA: string, 
  teamB: string, 
  apiKey?: string
): Promise<PostMortem> => {
    const keyToUse = apiKey || customApiKey || process.env.API_KEY;
    if (!keyToUse) throw new Error("API Key missing");
    const ai = new GoogleGenAI({ apiKey: keyToUse });
    
    const pick = prediction.bettingRecommendations.smartSelection?.selection || 
                 (prediction.bettingRecommendations as any).safestBet?.selection || "Unknown Pick";

    const prompt = `Match: ${teamA} vs ${teamB}\nPrediction Pick: ${pick}\nPredicted Score: ${prediction.predictedScore}\nACTUAL RESULT: ${actualScore}\nAnalyze WHY it failed in BURMESE. Return JSON { "culprit", "lesson", "adjustedStrategy" }.`;

    const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: 'application/json' }
    });
    
    return JSON.parse(extractJson(response.text || '{}'));
};
