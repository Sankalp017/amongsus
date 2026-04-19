import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { saveGameState, loadGameState } from "@/utils/localStorage";
import { calculateImposterWeight } from "@/utils/words";

interface SetupData {
  numPlayers: number;
  playerNames: string[];
  numSusPlayers: number;
  topics: string[];
  roundsSinceImposter?: number[];
  currentRound?: number;
}

interface GameState {
  numPlayers: number;
  playerNames: string[];
  numSusPlayers: number;
  topics: string[];
  mainWord: string;
  susWord: string;
  susPlayerIndices: number[];
  roundsSinceImposter: number[];
  currentRound: number;
}

/**
 * NameReveal – selects imposters for the round and reveals the word to the current player.
 * This implementation focuses on the imposter‑selection logic (using the cooldown
 * weight function) and then navigates to the discussion page.
 */
const NameReveal: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);

  // Load setup data either from navigation state or from localStorage
  useEffect(() => {
    let data: SetupData | undefined = location.state as SetupData | undefined;
    if (!data) {
      const stored = loadGameState();
      if (stored) data = stored as SetupData;
    }
    if (!data) {
      toast.error("Game setup not found. Please start a new game.");
      navigate("/setup");
      return;
    }
    setSetupData(data);
  }, [location.state, navigate]);

  // When we have the setup data, pick imposters and create the full game state
  useEffect(() => {
    if (!setupData) return;

    const {
      numPlayers,
      playerNames,
      numSusPlayers,
      topics,
      roundsSinceImposter = new Array(numPlayers).fill(0),
      currentRound = 1,
    } = setupData;

    // ----- Imposter selection with cooldown weighting -----
    const eligiblePlayers = Array.from({ length: numPlayers }, (_, i) => i);
    const weightedPool: number[] = [];

    eligiblePlayers.forEach(idx => {
      const roundsWaited = roundsSinceImposter[idx] ?? 0;
      const wasImposterLastRound = roundsWaited === 0;
      const weight = calculateImposterWeight(roundsWaited, wasImposterLastRound);
      for (let i = 0; i < weight; i++) weightedPool.push(idx);
    });

    // Randomly pick unique imposters
    const selectedImposters = new Set<number>();
    while (selectedImposters.size < numSusPlayers && weightedPool.length > 0) {
      const randIdx = Math.floor(Math.random() * weightedPool.length);
      selectedImposters.add(weightedPool[randIdx]);
    }

    // Update roundsSinceImposter for next round
    const newRoundsSinceImposter = roundsSinceImposter.map((cnt, idx) =>
      selectedImposters.has(idx) ? 0 : cnt + 1,
    );

    // Simple placeholder words (real game would fetch based on topics)
    const mainWord = "WORD";
    const susWord = "SUS";

    const newGameState: GameState = {
      numPlayers,
      playerNames,
      numSusPlayers,
      topics,
      mainWord,
      susWord,
      susPlayerIndices: Array.from(selectedImposters),
      roundsSinceImposter: newRoundsSinceImposter,
      currentRound,
    };

    setGameState(newGameState);
    saveGameState(newGameState);
  }, [setupData]);

  const handleProceed = () => {
    if (!gameState) return;
    navigate("/discussion", { state: { gameState } });
  };

  const handleGoBack = () => {
    navigate("/setup");
  };

  if (!gameState) {
    return null; // could show a spinner if desired
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-yellow-500 dark:bg-gradient-to-br dark:from-slate-900 dark:via-indigo-950 dark:to-slate-900 p-4">
      <Card className="w-full max-w-md bg-card text-card-foreground dark:bg-card/40 dark:backdrop-blur-lg border dark:border-white/20 p-6 sm:p-8 rounded-2xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl font-bold text-center">
            Imposter Selection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <p className="text-lg">
            Imposters have been chosen for this round.
          </p>
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleGoBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Button onClick={handleProceed}>
              Proceed
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NameReveal;