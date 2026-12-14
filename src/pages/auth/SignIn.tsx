import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import {
  Checkbox,
  Divider,
  Eyebrow,
  FormError,
  InfoNote,
  PasswordField,
  PrimaryButton,
  SecondaryButton,
  TextField,
} from "../../components/auth/FormControls";
import {
  FingerprintIcon,
  GoogleIcon,
  KeyIcon,
  MailIcon,
  ShieldCheckIcon,
} from "../../components/auth/icons";
import { validateEmail } from "../../lib/validation";
import { signIn } from "../../services/auth";

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next = {
      email: validateEmail(email),
      password: password ? undefined : "Password is required.",
    };
    setErrors(next);
    if (next.email || next.password) return;

    setLoading(true);
    try {
      await signIn({ email: email.trim(), password, remember });
      navigate("/dashboard");
    } catch (err) {
      setErrors({
        form: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Sign In"
      backTo="history"
      dots={{ current: 1, total: 3 }}
    >
      <Eyebrow>Dual-currency engine v2.4</Eyebrow>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">
        Welcome back to LedgerCraft
      </h1>
      <p className="mt-1 text-sm text-muted">
        Sign in to access your personal and shared workspaces.
      </p>

      {/* <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SecondaryButton>
          <GoogleIcon /> Continue with Google
        </SecondaryButton>
        <SecondaryButton>
          <FingerprintIcon /> Passkey / Touch ID
        </SecondaryButton>
      </div> */}

      <div className="my-5">
        <Divider>Or continue with email</Divider>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormError message={errors.form} />

        <TextField
          label="Work or Personal Email"
          aside="USD / NGN sync ready"
          type="email"
          autoComplete="email"
          placeholder="name@company.com"
          icon={<MailIcon />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />

        <PasswordField
          label="Password"
          aside={
            <Link
              to="/forgot-password"
              className="font-medium text-brand-600 hover:underline"
            >
              Forgot password?
            </Link>
          }
          autoComplete="current-password"
          placeholder="••••••••••••"
          icon={<KeyIcon />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <div className="flex items-center justify-between">
          <Checkbox
            label="Remember this device for 30 days"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
            <ShieldCheckIcon width={12} height={12} /> TLS 1.3
          </span>
        </div>

        <PrimaryButton loading={loading} className="cursor-pointer">
          Sign in to LedgerCraft
        </PrimaryButton>
      </form>

      <div className="mt-5">
        <InfoNote icon={<ShieldCheckIcon width={14} height={14} />}>
          <p className="font-semibold text-ink">
            Institutional Cryptographic Vault
          </p>
          Sessions are protected by AES-256 multi-tenant ledger shielding and
          hardware-level token signing.
        </InfoNote>
      </div>

      <p className="mt-6 text-center text-xs text-muted">
        By signing in, you acknowledge LedgerCraft's{" "}
        <a href="#" className="font-medium text-ink underline">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="#" className="font-medium text-ink underline">
          Privacy Policy
        </a>
        .
      </p>
      <p className="mt-4 text-center text-sm text-muted">
        Don't have an account?{" "}
        <Link
          to="/create-account"
          className="font-semibold text-brand-600 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
