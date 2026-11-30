export const queryKeys = {
  discoverFeed: ['discover', 'feed'] as const,
  discoverMatches: ['discover', 'matches'] as const,
  discoverStats: ['discover', 'stats'] as const,
  matchMessages: (matchId: string) => ['discover', 'matches', matchId, 'messages'] as const,
};

