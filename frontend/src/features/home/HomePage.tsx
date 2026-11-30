import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <motion.div
        aria-hidden="true"
        className="absolute h-72 w-72 rounded-full bg-rose-200/35 blur-3xl"
        animate={prefersReducedMotion ? undefined : { scale: [0.9, 1.1, 0.9], opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative w-full max-w-lg rounded-[2rem] border border-rose-100/80 bg-white/80 p-7 shadow-[0_20px_60px_-28px_rgba(244,63,94,0.35)] backdrop-blur-sm sm:p-10"
      >
        <motion.div
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-lg shadow-rose-500/25"
          animate={prefersReducedMotion ? undefined : { rotate: [0, -5, 5, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.5 }}
        >
          <Heart className="h-6 w-6 fill-current" />
        </motion.div>

        <div className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
          <Sparkles className="h-3.5 w-3.5" />
          A little nudge from Coy
        </div>

        <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-zinc-900 sm:text-4xl">
          Hmm, I knew you’d be here to find your{' '}
          <motion.span
            className="text-rose-500"
            animate={prefersReducedMotion ? undefined : { opacity: [1, 0.55, 1] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            crush.
          </motion.span>
        </h1>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-zinc-500 sm:text-base">
          Mutual interest is the only way in. Let’s see who feels the same spark.
        </p>

        <Link
          to="/discover"
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-500 px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-rose-500/25 transition-all hover:bg-rose-600 hover:shadow-lg hover:shadow-rose-500/30 active:scale-[0.98] sm:w-auto"
        >
          Let’s find them together
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.section>
    </div>
  );
}

