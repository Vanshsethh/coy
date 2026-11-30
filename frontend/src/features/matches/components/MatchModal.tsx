import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles, X } from 'lucide-react';
import { useEffect } from 'react';
import { ProfileImage } from '../../../components/profile/ProfileImage';

interface MatchModalProps {
  matchedProfile: {
    id: string;
    name: string;
    photoUrl: string;
  } | null;
  onClose: () => void;
  onViewMatches: () => void;
}

export function MatchModal({ matchedProfile, onClose, onViewMatches }: MatchModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!matchedProfile) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [matchedProfile, onClose]);

  if (!matchedProfile) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { scale: 0.9, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl border border-zinc-100"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close match dialog"
          className="absolute top-4 right-4 h-8 w-8 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          Mutual Interest
        </div>

        <h2
          id="match-modal-title"
          className="font-display text-2xl font-extrabold text-zinc-900 tracking-tight"
        >
          It’s a match!
        </h2>
        <p className="mt-1.5 text-sm text-zinc-500">
          You and <span className="font-medium text-zinc-800">{matchedProfile.name}</span> both
          liked each other.
        </p>

        {/* Overlapping Avatars */}
        <div className="my-6 flex items-center justify-center">
          <div className="h-24 w-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-rose-100 flex items-center justify-center -mr-4 z-10">
            <span className="font-display font-bold text-xl text-rose-600">You</span>
          </div>

          <div className="z-20 h-9 w-9 rounded-full bg-rose-500 border-2 border-white shadow flex items-center justify-center text-white">
            <Heart className="w-4 h-4 fill-white" />
          </div>

          <div className="h-24 w-24 rounded-full border-4 border-white shadow-md overflow-hidden -ml-4 z-10">
            <ProfileImage
              src={matchedProfile.photoUrl}
              alt={matchedProfile.name}
              className="w-full h-full"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onViewMatches}
            className="w-full py-3 px-4 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            View Matches
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-4 rounded-2xl bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 font-semibold text-sm transition-colors"
          >
            Keep Discovering
          </button>
        </div>
      </motion.div>
    </div>
  );
}

