import React, { useState } from 'react';
import { BarChart3, Globe2, Layers, Sparkles, TrendingUp } from 'lucide-react';

interface VisualFrameProps {
  src?: string;
  alt: string;
  category?: string;
  title: string;
  metric?: string;
  aspectClass?: string;
  className?: string;
}

export const VisualFrame: React.FC<VisualFrameProps> = ({
  src,
  alt,
  category = 'Digital Growth',
  title,
  metric,
  aspectClass = 'aspect-[4/3]',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-slate-900 ${aspectClass} ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Domain-grounded architectural SVG/CSS visual fallback for secondary cards or failed external URLs
  const Icon =
    category === 'SEO'
      ? Globe2
      : category === 'Paid Ads'
      ? TrendingUp
      : category === 'AI Marketing'
      ? Sparkles
      : category === 'Content'
      ? Layers
      : BarChart3;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#0A1628] via-[#11223D] to-[#1E3A8A] text-white p-6 flex flex-col justify-between ${aspectClass} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 320 240"
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="ls-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.75" />
          </pattern>
        </defs>
        <rect width="320" height="240" fill="url(#ls-grid)" />
        <path
          d="M0 190 Q 90 150, 160 120 T 320 55"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="2.5"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-blue-300">
          {category}
        </span>
        <Icon className="w-5 h-5 text-blue-300" />
      </div>

      <div className="relative z-10 space-y-1.5">
        {metric && (
          <p className="font-mono text-sm font-medium text-blue-300 tabular-nums">
            {metric}
          </p>
        )}
        <p className="font-display text-lg font-semibold text-white leading-snug line-clamp-2">
          {title}
        </p>
      </div>
    </div>
  );
};
