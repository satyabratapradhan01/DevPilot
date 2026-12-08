import { useId } from 'react';

/**
 * DevPilot mark: modern two-piece Aero-D emblem pairing a swept C-hood wing
 * with a forward coral-red pilot delta wedge aligned along a crisp vertical D spine.
 * tone="dark" (default) uses an obsidian-cobalt squircle; tone="light" uses an ivory squircle.
 */
export default function DevPilotLogo({ className = 'w-8 h-8', alt = 'DevPilot logo', tone = 'dark' }) {
  const uid = useId().replace(/:/g, '');
  const isLight = tone === 'light';
  const tileGrad = `dp-tile-${uid}`;
  const hoodGrad = `dp-hood-${uid}`;
  const wedgeGrad = `dp-wedge-${uid}`;

  return (
    <svg
      viewBox="0 0 32 32"
      className={`select-none shrink-0 ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <defs>
        <linearGradient id={tileGrad} x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          {isLight ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1F3F9" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#1E1C1A" />
              <stop offset="55%" stopColor="#141418" />
              <stop offset="100%" stopColor="#0C1733" />
            </>
          )}
        </linearGradient>

        <linearGradient id={hoodGrad} x1="8" y1="7" x2="25" y2="25" gradientUnits="userSpaceOnUse">
          {isLight ? (
            <>
              <stop offset="0%" stopColor="#16130F" />
              <stop offset="100%" stopColor="#272C3D" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E9F8" />
            </>
          )}
        </linearGradient>

        <linearGradient id={wedgeGrad} x1="8" y1="11" x2="19" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF6B4A" />
          <stop offset="100%" stopColor="#F5333F" />
        </linearGradient>
      </defs>

      {/* Squircle frame */}
      <rect width="32" height="32" rx="8.5" fill={`url(#${tileGrad})`} />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="8"
        fill="none"
        stroke={isLight ? '#16130F' : '#FFFFFF'}
        strokeOpacity={isLight ? '0.1' : '0.13'}
      />

      {/* Outer swept "D" hood */}
      <path
        fill={`url(#${hoodGrad})`}
        d="M8 8.7C8 7.87 8.67 7.2 9.5 7.2h6.3c5.6 0 8.8 3.6 8.8 8.8s-3.2 8.8-8.8 8.8H9.5c-.83 0-1.5-.67-1.5-1.5v-.7l3.6-1.6h4.2c3.3 0 5-2 5-5s-1.7-5-5-5h-4.2L8 9.4v-.7Z"
      />

      {/* Inner forward pilot delta wedge */}
      <path
        fill={`url(#${wedgeGrad})`}
        d="M8 11.98c0-.58.61-.95 1.13-.7l9.28 4.18c.46.21.46.87 0 1.08l-9.28 4.18c-.52.24-1.13-.13-1.13-.7.65-2.67.65-5.37 0-8.04Z"
      />
    </svg>
  );
}

/** Mark + serif wordmark. */
export function DevPilotWordmark({ className = '', tone = 'dark', size = 'md' }) {
  const text = tone === 'light' ? 'text-white' : 'text-[#16130F]';
  const sizes = {
    sm: { mark: 'w-6 h-6', text: 'text-[20px]' },
    md: { mark: 'w-7 h-7', text: 'text-[24px]' },
  };
  const s = sizes[size] ?? sizes.md;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <DevPilotLogo className={s.mark} alt="" tone={tone === 'light' ? 'light' : 'dark'} />
      <span className={`font-display ${s.text} leading-none tracking-[-0.035em] ${text}`}>DevPilot</span>
    </span>
  );
}
