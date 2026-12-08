/**
 * DevPilot mark: a solid "D" with a red text cursor in its counter.
 * tone="dark" (default) is an ink tile; tone="light" is a white tile for dark backgrounds.
 */
export default function DevPilotLogo({ className = 'w-8 h-8', alt = 'DevPilot logo', tone = 'dark' }) {
  const tile = tone === 'light' ? '#FFFFFF' : '#16130F';
  const bowl = tone === 'light' ? '#16130F' : '#FFFFFF';
  return (
    <svg
      viewBox="0 0 32 32"
      className={`select-none shrink-0 ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <rect width="32" height="32" rx="8" fill={tile} />
      <path
        fill={bowl}
        fillRule="evenodd"
        d="M7.5 7h8c5.3 0 9 3.8 9 9s-3.7 9-9 9h-8zM11.8 11v10h3.5c2.8 0 4.9-2.1 4.9-5s-2.1-5-4.9-5z"
      />
      <rect x="13.6" y="13" width="2.2" height="6" rx=".6" fill="#F5333F" />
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
