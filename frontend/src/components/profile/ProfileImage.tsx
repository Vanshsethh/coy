import { useState } from 'react';
import { cn } from '../../utils/cn';

interface ProfileImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProfileImage({ src, alt, className }: ProfileImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    const initials = alt
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gradient-to-br from-rose-100 to-amber-50 text-rose-700 font-display font-bold text-3xl select-none',
          className
        )}
        aria-label={alt}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="eager"
      draggable={false}
      onError={() => setHasError(true)}
      className={cn('object-cover select-none', className)}
    />
  );
}

