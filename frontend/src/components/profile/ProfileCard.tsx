import { Briefcase, GraduationCap, Info, MapPin } from 'lucide-react';
import { useState } from 'react';
import type { Profile } from '../../types/profile.types';
import { cn } from '../../utils/cn';
import { ProfileImage } from './ProfileImage';

interface ProfileCardProps {
  profile: Profile;
  isTop?: boolean;
}

export function ProfileCard({ profile, isTop = false }: ProfileCardProps) {
  const [showMore, setShowMore] = useState(false);

  return (
    <article className="relative w-full h-full rounded-3xl overflow-hidden bg-white border border-zinc-200/80 shadow-[0_12px_36px_-12px_rgba(24,24,27,0.14)] select-none">
      {/* Main Profile Photo */}
      <ProfileImage
        src={profile.photoUrl}
        alt={profile.name}
        className="w-full h-full object-cover"
      />

      {/* Gradient Scrim */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 transition-all duration-200 pointer-events-none',
          showMore
            ? 'top-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/75 to-zinc-950/30'
            : 'h-[58%] bg-gradient-to-t from-zinc-950/90 via-zinc-950/45 to-transparent'
        )}
      />

      {/* Profile Content Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-5 text-white flex flex-col gap-2.5">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl sm:text-[26px] font-bold leading-tight tracking-tight truncate">
              {profile.name}, <span className="font-semibold text-white/90">{profile.age}</span>
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-white/85">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-rose-300" />
                {profile.city}
              </span>
              {profile.college && (
                <span className="inline-flex items-center gap-1 truncate">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0 text-rose-300" />
                  <span className="truncate">{profile.college}</span>
                </span>
              )}
            </div>
          </div>

          {isTop && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowMore((prev) => !prev);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label={showMore ? 'Hide profile details' : 'Show more profile details'}
              aria-expanded={showMore}
              className="shrink-0 h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors"
            >
              <Info className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Bio */}
        <p
          className={cn(
            'text-sm text-white/90 leading-relaxed',
            showMore ? '' : 'line-clamp-2'
          )}
        >
          {profile.bio}
        </p>

        {/* Occupation when expanded */}
        {showMore && profile.occupation && (
          <div className="flex items-center gap-1.5 text-xs text-white/80 pt-0.5">
            <Briefcase className="w-3.5 h-3.5 text-rose-300" />
            <span>{profile.occupation}</span>
          </div>
        )}

        {/* Interests */}
        {profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {(showMore ? profile.interests : profile.interests.slice(0, 3)).map((interest) => (
              <span
                key={interest}
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/15 backdrop-blur-sm border border-white/15 text-white/95"
              >
                {interest}
              </span>
            ))}
            {!showMore && profile.interests.length > 3 && (
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-white/10 text-white/75">
                +{profile.interests.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

