import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { Heart, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ProfileCard } from '../../../components/profile/ProfileCard';
import type { Profile, SwipeDirection } from '../../../types/profile.types';
import { cn } from '../../../utils/cn';

interface SwipeDeckProps {
  profiles: Profile[];
  onSwipe: (profileId: string, direction: SwipeDirection) => Promise<void>;
  isModalOpen?: boolean;
}

const SWIPE_DISTANCE_THRESHOLD = 100;
const SWIPE_VELOCITY_THRESHOLD = 500;

interface DraggableTopCardProps {
  profile: Profile;
  onTriggerSwipe: (direction: SwipeDirection) => Promise<void>;
  isBusy: boolean;
}

function DraggableTopCard({
  profile,
  onTriggerSwipe,
  isBusy,
}: DraggableTopCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], prefersReducedMotion ? [0, 0, 0] : [-12, 0, 12]);
  const likeOpacity = useTransform(x, [25, 110], [0, 1]);
  const passOpacity = useTransform(x, [-110, -25], [1, 0]);

  const handleDragEnd = async (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (isBusy) return;

    const { offset, velocity } = info;
    if (offset.x >= SWIPE_DISTANCE_THRESHOLD || velocity.x >= SWIPE_VELOCITY_THRESHOLD) {
      await animate(x, 420, { duration: prefersReducedMotion ? 0.05 : 0.22 });
      try {
        await onTriggerSwipe('LIKE');
      } catch {
        animate(x, 0, { type: 'spring', stiffness: 400, damping: 28 });
      }
      return;
    }

    if (offset.x <= -SWIPE_DISTANCE_THRESHOLD || velocity.x <= -SWIPE_VELOCITY_THRESHOLD) {
      await animate(x, -420, { duration: prefersReducedMotion ? 0.05 : 0.22 });
      try {
        await onTriggerSwipe('PASS');
      } catch {
        animate(x, 0, { type: 'spring', stiffness: 400, damping: 28 });
      }
      return;
    }

    animate(x, 0, { type: 'spring', stiffness: 450, damping: 30 });
  };

  return (
    <motion.div
      style={{ x, rotate }}
      drag={isBusy ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      initial={prefersReducedMotion ? false : { scale: 0.96, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing touch-pan-y"
    >
      {/* LIKE Stamp */}
      <motion.div
        style={{ opacity: likeOpacity }}
        className="pointer-events-none absolute top-6 left-6 z-20 rounded-xl border-[3px] border-emerald-400 bg-emerald-500/20 px-3.5 py-1 -rotate-12 backdrop-blur-xs"
      >
        <span className="font-display text-lg font-extrabold tracking-widest text-emerald-300">
          LIKE
        </span>
      </motion.div>

      {/* PASS Stamp */}
      <motion.div
        style={{ opacity: passOpacity }}
        className="pointer-events-none absolute top-6 right-6 z-20 rounded-xl border-[3px] border-rose-400 bg-rose-500/20 px-3.5 py-1 rotate-12 backdrop-blur-xs"
      >
        <span className="font-display text-lg font-extrabold tracking-widest text-rose-300">
          PASS
        </span>
      </motion.div>

      <ProfileCard profile={profile} isTop />
    </motion.div>
  );
}

export function SwipeDeck({ profiles, onSwipe, isModalOpen = false }: SwipeDeckProps) {
  const [isBusy, setIsBusy] = useState(false);
  const [buttonExitDir, setButtonExitDir] = useState<SwipeDirection | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const topProfile = profiles[0];
  const nextProfile = profiles[1];

  const handleSwipe = useCallback(
    async (direction: SwipeDirection) => {
      if (!topProfile || isBusy) return;
      setIsBusy(true);
      try {
        await onSwipe(topProfile.id, direction);
      } finally {
        setIsBusy(false);
        setButtonExitDir(null);
      }
    },
    [topProfile, isBusy, onSwipe]
  );

  const handleButtonAction = useCallback(
    async (direction: SwipeDirection) => {
      if (!topProfile || isBusy) return;
      setButtonExitDir(direction);
      if (!prefersReducedMotion) {
        await new Promise((r) => setTimeout(r, 150));
      }
      await handleSwipe(direction);
    },
    [topProfile, isBusy, prefersReducedMotion, handleSwipe]
  );

  useEffect(() => {
    if (isModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        void handleButtonAction('PASS');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        void handleButtonAction('LIKE');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleButtonAction, isModalOpen]);

  if (!topProfile) return null;

  return (
    <div className="flex flex-col items-center w-full">
      {/* Card Stack Container */}
      <div
        className={cn(
          'relative w-full max-w-[380px] aspect-[3/4] max-h-[540px] transition-transform duration-150',
          buttonExitDir === 'LIKE' && 'translate-x-10 rotate-3 opacity-70',
          buttonExitDir === 'PASS' && '-translate-x-10 -rotate-3 opacity-70'
        )}
      >
        {nextProfile && (
          <div
            key={nextProfile.id}
            className="absolute inset-0 z-0 scale-[0.95] translate-y-3 opacity-85 pointer-events-none"
          >
            <ProfileCard profile={nextProfile} />
          </div>
        )}

        <DraggableTopCard
          key={topProfile.id}
          profile={topProfile}
          onTriggerSwipe={handleSwipe}
          isBusy={isBusy}
        />
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => void handleButtonAction('PASS')}
          disabled={isBusy}
          aria-label="Pass profile"
          className="group h-14 w-14 rounded-full bg-white border border-zinc-200 shadow-sm hover:shadow-md hover:border-zinc-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center text-zinc-500 hover:text-zinc-800 transition-all"
        >
          <X className="w-6 h-6 transition-transform group-hover:scale-110" strokeWidth={2.5} />
        </button>

        <button
          type="button"
          onClick={() => void handleButtonAction('LIKE')}
          disabled={isBusy}
          aria-label="Like profile"
          className="group h-16 w-16 rounded-full bg-rose-500 hover:bg-rose-600 shadow-md shadow-rose-500/25 hover:shadow-lg hover:shadow-rose-500/30 active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center text-white transition-all"
        >
          <Heart
            className="w-7 h-7 fill-white transition-transform group-hover:scale-110"
            strokeWidth={2}
          />
        </button>
      </div>

      <p className="hidden sm:block mt-3 text-xs text-zinc-400">
        Drag card or use <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 text-zinc-600">←</kbd>{' '}
        <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 text-zinc-600">→</kbd> keys
      </p>
    </div>
  );
}

