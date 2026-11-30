import { Calendar, Heart, MapPin, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { ProfileImage } from '../../../components/profile/ProfileImage';
import type { MatchItem } from '../../../types/profile.types';
import { MatchChatDialog } from './MatchChatDialog';

interface MatchesViewProps {
  matches: MatchItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onGoDiscover: () => void;
}

function formatMatchDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function MatchesView({
  matches,
  isLoading,
  isError,
  onRetry,
  onGoDiscover,
}: MatchesViewProps) {
  const [selectedMatch, setSelectedMatch] = useState<MatchItem | null>(null);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="h-72 rounded-2xl bg-zinc-200/70 animate-pulse border border-zinc-200/50"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-3xl bg-white border border-zinc-200/80 p-8 text-center max-w-md mx-auto">
        <p className="text-sm font-medium text-zinc-800">Couldn’t load your matches.</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 px-5 py-2.5 rounded-full bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
        >
          Try again
        </button>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-zinc-200/80 p-10 text-center max-w-md mx-auto shadow-xs">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 mb-4">
          <Heart className="w-6 h-6" />
        </div>
        <h3 className="font-display text-lg font-bold text-zinc-900">No mutual matches yet.</h3>
        <p className="mt-1.5 text-sm text-zinc-500">
          Keep discovering and see where it goes. Coy only connects you when interest is mutual.
        </p>
        <button
          type="button"
          onClick={onGoDiscover}
          className="mt-6 px-6 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition-colors"
        >
          Start Discovering
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map((item) => (
          <article
            key={item.id}
            className="group rounded-2xl bg-white border border-zinc-200/80 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
              <ProfileImage
                src={item.profile.photoUrl}
                alt={item.profile.name}
                className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
              />
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[11px] font-medium text-zinc-700 shadow-xs">
                <Calendar className="w-3 h-3 text-rose-500" />
                {formatMatchDate(item.matchedAt)}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-zinc-900">
                  {item.profile.name},{' '}
                  <span className="font-semibold text-zinc-600">{item.profile.age}</span>
                </h3>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-zinc-500">
                  <MapPin className="w-3 h-3 text-rose-400" />
                  {item.profile.city}
                  {item.profile.college ? ` · ${item.profile.college}` : ''}
                </p>
              </div>

              <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                {item.profile.bio}
              </p>

              {item.profile.interests.length > 0 && (
                <div className="mt-auto pt-2 flex flex-wrap gap-1">
                  {item.profile.interests.slice(0, 3).map((interest) => (
                    <span
                      key={interest}
                      className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedMatch(item)}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-600"
              >
                <MessageCircle className="h-4 w-4" />
                Start chat
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedMatch && (
        <MatchChatDialog match={selectedMatch} onClose={() => setSelectedMatch(null)} />
      )}
    </>
  );
}

