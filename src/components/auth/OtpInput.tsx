import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
};

/** Six-box one-time code input with auto-advance, backspace, arrow keys and paste. */
export default function OtpInput({ value, onChange, length = 6, error, disabled, autoFocus }: OtpInputProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focus = (i: number) => inputs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  function setDigit(i: number, d: string) {
    const next = digits.slice();
    next[i] = d;
    onChange(next.join("").slice(0, length));
  }

  function handleChange(i: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) return;
    if (clean.length > 1) {
      // Typing over an existing digit or autofill dropping several digits at once.
      fill(i, clean);
      return;
    }
    setDigit(i, clean);
    focus(i + 1);
  }

  function fill(start: number, text: string) {
    const next = digits.slice();
    let i = start;
    for (const ch of text) {
      if (i >= length) break;
      next[i++] = ch;
    }
    onChange(next.join(""));
    focus(i);
  }

  function handleKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[i]) setDigit(i, "");
      else if (i > 0) {
        setDigit(i - 1, "");
        focus(i - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(i + 1);
    }
  }

  function handlePaste(i: number, e: ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!text) return;
    e.preventDefault();
    fill(i, text);
  }

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-3" role="group" aria-label="Verification code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            inputs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={length}
          aria-label={`Digit ${i + 1}`}
          value={d}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={(e) => handlePaste(i, e)}
          onFocus={(e) => e.target.select()}
          className={`h-14 w-full rounded-lg border-2 bg-field text-center text-xl font-semibold text-ink transition focus:bg-white focus:outline-none disabled:opacity-60 ${
            error ? "border-red-400 focus:border-red-500" : "border-transparent focus:border-brand-500"
          }`}
        />
      ))}
    </div>
  );
}
