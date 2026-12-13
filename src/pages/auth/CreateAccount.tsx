import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { FormError, InfoNote, PasswordField, PrimaryButton, TextField } from "../../components/auth/FormControls";
import PasswordStrengthMeter from "../../components/auth/PasswordStrengthMeter";
import { BookIcon, CheckCircleIcon, CheckIcon, ListCheckIcon, MailIcon, ShieldIcon } from "../../components/auth/icons";
import { isPasswordValid, validateEmail } from "../../lib/validation";
import { signUp, type Currency } from "../../services/auth";

type Errors = Partial<Record<"fullName" | "email" | "password" | "form", string>>;

const CURRENCIES: { code: Currency; name: string; detail: string }[] = [
  { code: "NGN", name: "Nigerian Naira", detail: "Central Bank peg / P2P rate" },
  { code: "USD", name: "US Dollar", detail: "Global accounts & transfers" },
];

export default function CreateAccount() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currency, setCurrency] = useState<Currency>("NGN");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const passwordOk = isPasswordValid(password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {
      fullName: fullName.trim() ? undefined : "Full name is required.",
      email: validateEmail(email),
      password: passwordOk ? undefined : "Use 8+ characters with upper & lowercase letters, a number and a symbol.",
    };
    setErrors(next);
    if (next.fullName || next.email || next.password) return;

    setLoading(true);
    try {
      await signUp({ fullName: fullName.trim(), email: email.trim(), password, baseCurrency: currency });
      navigate("/sign-in");
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Create Account"
      backTo="/sign-in"
      dots={{ current: 2, total: 3 }}
      footer={
        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/sign-in" className="font-semibold text-brand-600 hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <h1 className="text-2xl font-bold tracking-tight">Create your LedgerCraft account</h1>
      <p className="mt-1 text-sm text-muted">
        Simple tracking for personal spending, household splits, and small business teams.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormError message={errors.form} />

        <TextField
          label="Full Name"
          aside="Legal identity"
          autoComplete="name"
          placeholder="Amara Okafor"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={errors.fullName}
        />

        <TextField
          label="Work or Personal Email"
          type="email"
          autoComplete="email"
          placeholder="amara@example.com"
          icon={<MailIcon />}
          iconPosition="right"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <div>
          <PasswordField
            label="Password"
            aside={
              passwordOk ? (
                <span className="inline-flex items-center gap-1 font-medium text-brand-600">
                  <CheckCircleIcon width={12} height={12} /> 8+ chars verified
                </span>
              ) : (
                "8+ characters"
              )
            }
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <PasswordStrengthMeter password={password} variant="bars" />
        </div>

        <fieldset>
          <div className="mb-1.5 flex items-center justify-between">
            <legend className="text-sm font-medium text-ink">Primary Base Currency</legend>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-600">
              <CheckIcon width={12} height={12} /> Multi-Ledger
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {CURRENCIES.map((c) => {
              const selected = c.code === currency;
              return (
                <label
                  key={c.code}
                  className={`relative cursor-pointer rounded-lg border p-3 transition ${
                    selected ? "border-brand-500 bg-brand-50 ring-2 ring-brand-100" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="currency"
                    value={c.code}
                    checked={selected}
                    onChange={() => setCurrency(c.code)}
                    className="sr-only"
                  />
                  <span
                    className={`absolute top-3 right-3 grid size-4 place-items-center rounded-full border ${
                      selected ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300"
                    }`}
                  >
                    {selected && <CheckIcon width={10} height={10} strokeWidth={3} />}
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider text-brand-600 uppercase">
                    {c.code === "NGN" ? "₦" : "$"} {c.code}
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold">{c.name}</span>
                  <span className="block text-xs text-muted">{c.detail}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <InfoNote>
          Independent multi-currency tracking prevents conversion loss. Both USD &amp; NGN accounts are fully
          enabled automatically.
        </InfoNote>

        <PrimaryButton loading={loading}>Create Account</PrimaryButton>

        <p className="text-center text-xs text-muted">
          By continuing, you agree to our <a href="#" className="font-medium text-ink underline">Terms of Use</a> and{" "}
          <a href="#" className="font-medium text-ink underline">Privacy Policy</a>.
        </p>
      </form>

      <div className="mt-6">
        <p className="mb-3 text-center text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
          Institutional grade security
        </p>
        <div className="grid grid-cols-3 gap-2">
          <Badge icon={<ShieldIcon width={14} height={14} />}>AES-256 Vault</Badge>
          <Badge icon={<BookIcon width={14} height={14} />}>Dual Bookkeeping</Badge>
          <Badge icon={<ListCheckIcon width={14} height={14} />}>Audit Trails</Badge>
        </div>
      </div>
    </AuthLayout>
  );
}

function Badge({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-[11px] font-medium text-slate-600">
      <span className="text-brand-600">{icon}</span>
      {children}
    </div>
  );
}
