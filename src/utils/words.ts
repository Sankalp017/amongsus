export const wordCategories = [
  "Animals",
  "Food",
  "Countries",
  "Movies",
  "Books",
  "Technology",
  "Sports",
  "Music",
  "Apps",
  "Games",
  "Science",
  "History",
  "Art",
  "Travel",
  "Nature",
  "Fashion",
  "Health",
  "Education",
  "Business",
  "Politics"
] as const;

// Add this function to calculate weights with cooldown for recent imposters
export function calculateImposterWeight(roundsWaited: number, wasImposterLastRound: boolean): number {
  // Penalize players who were imposters last round
  if (wasImposterLastRound) {
    return 1; // Low weight to prevent immediate re-selection
  }
  // Normal weight calculation
  return Math.min(roundsWaited + 2, 5); // Cap at 5 to prevent extreme weights
}