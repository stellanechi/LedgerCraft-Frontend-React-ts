import { useId, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { ArrowRightIcon, EyeIcon, EyeOffIcon, InfoIcon } from "./icons";

/* ------------------------------------------------------------------ */
/* Text field                                                          */
/* ------------------------------------------------------------------ */

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Small text to the right of the label (hint or link). */
  aside?: ReactNode;
  /** Icon shown inside the field. */
  icon?: ReactNode;
  /** Icon placement. Defaults to left. */
  iconPosition?: "left" | "right";
  /** Element placed at the right edge of the field (e.g. show/hide button). */
  trailing?: ReactNode;
  error?: string;
  /** Uppercase small label style used on the recovery screens. */
  compactLabel?: boolean;
};

export function TextField({
  label,
  aside,
  icon,
  iconPosition = "left",
  trailing,
  error,
  compactLabel,
  className = "",
  id,
  ...inputProps
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const hasLeftIcon = icon && iconPosition === "left";
  const hasRight = trailing || (icon && iconPosition === "right");

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className={
            compactLabel
              ? "text-[11px] font-semibold tracking-wider text-slate-600 uppercase"
              : "text-sm font-medium text-ink"
          }
        >
          {label}
        </label>
        {aside && <div className="text-xs text-muted">{aside}</div>}
      </div>

      <div className="relative">
        {hasLeftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-11 w-full rounded-lg border bg-field text-sm text-ink placeholder:text-slate-400 transition focus:bg-white focus:ring-4 focus:outline-none ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-transparent focus:border-brand-500 focus:ring-brand-100"
          } ${hasLeftIcon ? "pl-10" : "pl-3.5"} ${hasRight ? "pr-11" : "pr-3.5"}`}
          {...inputProps}
        />
        {hasRight && (
          <span className="absolute inset-y-0 right-3 flex items-center text-slate-400">
            {trailing ?? icon}
          </span>
        )}
      </div>

      {error && (
        <p id={errorId} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Password field                                                      */
/* ------------------------------------------------------------------ */

type PasswordFieldProps = Omit<TextFieldProps, "type" | "trailing" | "iconPosition">;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="text-slate-500 transition hover:text-ink"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

type PrimaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export function PrimaryButton({ children, loading, disabled, className = "", ...rest }: PrimaryButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      ) : (
        <>
          {children}
          <ArrowRightIcon />
        </>
      )}
    </button>
  );
}

export function SecondaryButton({ children, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-ink transition hover:bg-slate-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Checkbox                                                            */
/* ------------------------------------------------------------------ */

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
  description?: ReactNode;
};

export function Checkbox({ label, description, id, className = "", ...rest }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label htmlFor={inputId} className={`flex cursor-pointer items-start gap-2.5 ${className}`}>
      <input
        id={inputId}
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-slate-300 accent-brand-600"
        {...rest}
      />
      <span className="text-sm">
        <span className="text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Notes, dividers, progress                                           */
/* ------------------------------------------------------------------ */

export function InfoNote({ children, icon, tone = "brand" }: { children: ReactNode; icon?: ReactNode; tone?: "brand" | "slate" }) {
  return (
    <div
      className={`flex gap-2.5 rounded-lg p-3 text-xs leading-relaxed ${
        tone === "brand" ? "bg-brand-50 text-slate-700" : "bg-slate-50 text-slate-600 ring-1 ring-slate-200"
      }`}
    >
      <span className="mt-px shrink-0 text-brand-600">{icon ?? <InfoIcon width={14} height={14} />}</span>
      <div>{children}</div>
    </div>
  );
}

export function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
      <span className="h-px flex-1 bg-slate-200" />
      {children}
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
      <span className="size-1.5 rounded-full bg-brand-500" />
      {children}
    </p>
  );
}

/** Segmented step bar used on the password-recovery flow. */
export function StepProgress({ label, step, total, right }: { label: string; step: number; total: number; right?: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase">
        <span className="text-brand-600">
          {label} • Step {step} of {total}
        </span>
        <span className="text-muted normal-case tracking-normal font-medium">{right}</span>
      </div>
      <div className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i < step ? "bg-brand-600" : "bg-slate-200"}`} />
        ))}
      </div>
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
      {message}
    </p>
  );
}
