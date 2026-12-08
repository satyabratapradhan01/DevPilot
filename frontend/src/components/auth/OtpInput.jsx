import { useRef } from 'react';

/** Six single-digit boxes. Supports typing, backspace, arrow keys and pasting a full code. */
export default function OtpInput({ value, onChange, disabled, length = 6, autoFocus = true, idPrefix = 'otp' }) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const setAt = (i, d) => {
    const next = digits.slice();
    next[i] = d;
    onChange(next.join('').slice(0, length));
  };

  const focus = (i) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const handleChange = (i, raw) => {
    const clean = raw.replace(/\D/g, '');
    if (!clean) {
      setAt(i, '');
      return;
    }
    if (clean.length > 1) {
      // autofill or paste into one box
      const merged = (digits.slice(0, i).join('') + clean).slice(0, length);
      onChange(merged);
      focus(merged.length);
      return;
    }
    setAt(i, clean);
    focus(i + 1);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      e.preventDefault();
      setAt(i - 1, '');
      focus(i - 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!text) return;
    e.preventDefault();
    onChange(text);
    focus(text.length);
  };

  return (
    <div className="flex justify-between gap-2" onPaste={handlePaste}>
      {digits.map((d, i) => (
        <input
          key={i}
          id={i === 0 ? idPrefix : undefined}
          ref={(el) => (refs.current[i] = el)}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          value={d}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
          className={`auth-field w-full min-w-0 h-14 sm:h-[60px] text-center font-mono text-[22px] ${d ? 'auth-field-filled' : ''}`}
        />
      ))}
    </div>
  );
}
