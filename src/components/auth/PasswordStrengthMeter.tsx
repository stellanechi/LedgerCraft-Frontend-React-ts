import { getPasswordStrength, PASSWORD_RULES } from "../../lib/validation";
import { CheckCircleIcon, CheckIcon } from "./icons";

const BAR_COLORS = ["bg-slate-200", "bg-red-500", "bg-amber-500", "bg-brand-500", "bg-brand-600"];

type Props = {
  password: string;
  /** "bars": four segments only. "detailed": bar, label, entropy and rule checklist. */
  variant?: "bars" | "detailed";
};

export default function PasswordStrengthMeter({ password, variant = "bars" }: Props) {
  const { score, label, entropy } = getPasswordStrength(password);

  const bars = (
    <div className="flex gap-1.5" aria-hidden>
      {[1, 2, 3, 4].map((i) => (
        <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= score ? BAR_COLORS[score] : "bg-slate-200"}`} />
      ))}
    </div>
  );

  if (variant === "bars") {
    return (
      <div className="mt-2" role="status" aria-label={label ? `Password strength: ${label}` : undefined}>
        {bars}
      </div>
    );
  }

  return (
    <div className="mt-2.5 space-y-2" role="status">
      {bars}
      {password && (
        <div className="flex items-center justify-between text-xs">
          <span className={`inline-flex items-center gap-1 font-medium ${score >= 3 ? "text-brand-600" : "text-amber-600"}`}>
            <CheckCircleIcon width={12} height={12} /> {label}
          </span>
          <span className="text-muted">Entropy: {entropy} bits</span>
        </div>
      )}
      <ul className="flex flex-wrap gap-1.5">
        {PASSWORD_RULES.map((rule) => {
          const ok = rule.test(password);
          return (
            <li
              key={rule.id}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ring-1 transition ${
                ok ? "bg-brand-50 text-brand-700 ring-brand-100" : "bg-white text-slate-500 ring-slate-200"
              }`}
            >
              <CheckIcon width={11} height={11} strokeWidth={3} className={ok ? "" : "opacity-30"} />
              {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
