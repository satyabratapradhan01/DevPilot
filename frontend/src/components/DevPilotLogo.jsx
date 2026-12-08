/**
 * DevPilot mark: minimalist slanted architectural "/" + swept "D" wing monogram.
 * - variant="tile" (default): crisp rounded app tile for standalone icon slots.
 * - variant="mark": bare vector glyph for wordmarks and white app-tile containers.
 * - tone="dark" (default): ink mark (or obsidian tile); tone="light": white mark (or white tile).
 */
export default function DevPilotLogo({
  className = 'w-8 h-8',
  alt = 'DevPilot logo',
  tone = 'dark',
  variant = 'tile',
}) {
  const isLight = tone === 'light';

  if (variant === 'mark') {
    const fill = isLight ? '#FFFFFF' : '#16130F';
    return (
      <svg
        viewBox="0 0 32 32"
        className={`select-none shrink-0 ${className}`}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        <path fill={fill} d="M10.2 6.5h4.1L8.7 25.5H4.6L10.2 6.5Z" />
        <path
          fill={fill}
          d="M16.7 6.5h2.9c5.6 0 8.4 3.7 7.7 8.7-.7 5.4-5.3 10.3-12.1 10.3h-4.1l1.2-4.1h3.2c4.4 0 7.1-2.9 7.6-6.3.4-3-1.4-4.5-4.6-4.5h-3l1.2-4.1Z"
        />
      </svg>
    );
  }

  const tileFill = isLight ? '#FFFFFF' : '#16130F';
  const markFill = isLight ? '#16130F' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 32 32"
      className={`select-none shrink-0 ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    >
      <rect width="32" height="32" rx="9" fill={tileFill} />
      <g transform="translate(16 16) scale(0.68) translate(-16 -16)" fill={markFill}>
        <path d="M10.2 6.5h4.1L8.7 25.5H4.6L10.2 6.5Z" />
        <path d="M16.7 6.5h2.9c5.6 0 8.4 3.7 7.7 8.7-.7 5.4-5.3 10.3-12.1 10.3h-4.1l1.2-4.1h3.2c4.4 0 7.1-2.9 7.6-6.3.4-3-1.4-4.5-4.6-4.5h-3l1.2-4.1Z" />
      </g>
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
      <DevPilotLogo className={s.mark} alt="" tone={tone} variant="mark" />
      <span className={`font-display ${s.text} leading-none tracking-[-0.035em] ${text}`}>DevPilot</span>
    </span>
  );
}
