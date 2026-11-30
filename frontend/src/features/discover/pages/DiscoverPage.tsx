import { RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { SwipeDirection } from '../../../types/profile.types';
import { cn } from '../../../utils/cn';
import { MatchModal } from '../../matches/components/MatchModal';
import { MatchesView } from '../../matches/components/MatchesView';
import { useMatches } from '../../matches/hooks/useMatches';
import { SwipeDeck } from '../components/SwipeDeck';
import { useDiscoverFeed } from '../hooks/useDiscoverFeed';
import { useResetDemo } from '../hooks/useResetDemo';
import { useSwipeAction } from '../hooks/useSwipeAction';

type DiscoverTab = 'swipe' | 'matches';

export function DiscoverPage() {
  const [activeTab, setActiveTab] = useState<DiscoverTab>('swipe');
  const [matchedProfile, setMatchedProfile] = useState<{
    id: string;
    name: string;
    photoUrl: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const feedQuery = useDiscoverFeed();
  const matchesQuery = useMatches();
  const swipeMutation = useSwipeAction();
  const resetMutation = useResetDemo();

  const profiles = feedQuery.data?.profiles ?? [];
  const matches = matchesQuery.data ?? [];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const handleSwipe = async (profileId: string, direction: SwipeDirection) => {
    try {
      const result = await swipeMutation.mutateAsync({ profileId, direction });
      if (result.matched && result.match) {
        setMatchedProfile(result.match.profile);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      showToast(message);
      throw err;
    }
  };

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-6 flex flex-col">
      {/* Header + Sub-navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            Discover
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Meet people around you. Mutual interest only.
          </p>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Discover sections"
          className="inline-flex self-start sm:self-auto p-1 rounded-full bg-zinc-200/70 border border-zinc-200/60"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'swipe'}
            onClick={() => setActiveTab('swipe')}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm font-semibold transition-all',
              activeTab === 'swipe'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            )}
          >
            Explore
            {profiles.length > 0 && (
              <span className="ml-1.5 text-xs font-medium text-zinc-400">
                {profiles.length}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'matches'}
            onClick={() => setActiveTab('matches')}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm font-semibold transition-all inline-flex items-center gap-1.5',
              activeTab === 'matches'
                ? 'bg-white text-zinc-900 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-900'
            )}
          >
            Matches
            {matches.length > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-rose-500 text-white text-[11px] font-bold">
                {matches.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main View */}
      {activeTab === 'swipe' ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          {feedQuery.isLoading ? (
            <div className="w-full max-w-[380px] aspect-[3/4] max-h-[540px] rounded-3xl bg-zinc-200/70 animate-pulse border border-zinc-200/60" />
          ) : feedQuery.isError ? (
            <div className="rounded-3xl bg-white border border-zinc-200/80 p-8 text-center max-w-sm shadow-xs">
              <p className="text-sm font-medium text-zinc-800">
                Unable to load profiles right now.
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Make sure the backend server and PostgreSQL are running.
              </p>
              <button
                type="button"
                onClick={() => void feedQuery.refetch()}
                className="mt-4 px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : profiles.length === 0 ? (
            <div className="rounded-3xl bg-white border border-zinc-200/80 p-10 text-center max-w-sm shadow-xs">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-zinc-900">
                You’re all caught up.
              </h2>
              <p className="mt-1.5 text-sm text-zinc-500">
                There’s nobody left to discover right now.
              </p>
              <button
                type="button"
                onClick={() => void resetMutation.mutate()}
                disabled={resetMutation.isPending}
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-sm font-semibold transition-colors disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                {resetMutation.isPending ? 'Resetting...' : 'Reset Demo'}
              </button>
            </div>
          ) : (
            <SwipeDeck
              profiles={profiles}
              onSwipe={handleSwipe}
              isModalOpen={Boolean(matchedProfile)}
            />
          )}
        </div>
      ) : (
        <MatchesView
          matches={matches}
          isLoading={matchesQuery.isLoading}
          isError={matchesQuery.isError}
          onRetry={() => void matchesQuery.refetch()}
          onGoDiscover={() => setActiveTab('swipe')}
        />
      )}

      {/* Mutual Match Modal */}
      <MatchModal
        matchedProfile={matchedProfile}
        onClose={() => setMatchedProfile(null)}
        onViewMatches={() => {
          setMatchedProfile(null);
          setActiveTab('matches');
        }}
      />

      {/* Error Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-zinc-900 text-white text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

