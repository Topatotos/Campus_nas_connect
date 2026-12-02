import { useState } from 'react';
import type { EventCategory } from '../types/campus';

interface EventImageProps {
  src: string;
  alt: string;
  category: EventCategory;
  className?: string;
}

const CATEGORY_ICON: Record<EventCategory, string> = {
  AI: 'auto_awesome',
  Robotics: 'precision_manufacturing',
  'Open Source': 'code',
  Workshop: 'event',
};

export function EventImage({ src, alt, category, className = '' }: EventImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-primary-container via-surface-container-low to-primary-container/60 flex items-center justify-center ${className}`}
      >
        <div className="flex flex-col items-center gap-gutter-xs text-on-primary-container/80">
          <span className="material-symbols-outlined text-display-lg" aria-hidden="true">
            {CATEGORY_ICON[category]}
          </span>
          <span className="font-label text-label-md">{category}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`bg-surface-container-low object-cover ${className}`}
    />
  );
}
