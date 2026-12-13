import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { FormError, InfoNote, PrimaryButton, StepProgress, TextField } from "../../components/auth/FormControls";
import { LockIcon, MailIcon, ShieldCheckIcon } from "../../components/auth/icons";
import { validateEmail } from "../../lib/validation";
import { requestPasswordReset } from "../../services/auth";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const emailError = validateEmail(email);
    setError(emailError);
    setFormError(undefined);
    if (emailError) return;

    setLoading(true);
    try {
      const { sessionId } = await requestPasswordReset(email.trim());
      navigate("/verify-code", { state: { email: email.trim(), sessionId } });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Forgot Password"
      backTo="/sign-in"
      variant="card"
      footer={
        <p className="text-center text-sm text-muted">
          Remember your password?{" "}
          <Link to="/sign-in" className="font-semibold text-brand-600 hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <StepProgress label="Recovery" step={1} total={3} right="33% Completed" />

      <h1 className="mt-6 text-2xl font-bold tracking-tight">Forgot your password?</h1>
      <p className="mt-1 text-sm text-muted">
        Enter your registered work or personal email address. We'll dispatch a 6-digit cryptographic verification
        code to restore access to your dual-currency ledgers.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <FormError message={formError} />

        <TextField
          compactLabel
          label="Work or Personal Email"
          aside={
            <span className="inline-flex items-center gap-1 font-medium text-brand-600">
              <ShieldCheckIcon width={12} height={12} /> Secured Endpoint
            </span>
          }
          type="email"
          autoComplete="email"
          placeholder="amara@ledgercraft.com"
          icon={<MailIcon />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
          autoFocus
        />

        <InfoNote>
          For enterprise accounts with hardware tokens or passkeys, backup email verification recovery is fully
          processed by dual-ledger signing.
        </InfoNote>

        <PrimaryButton loading={loading}>Send Verification Code</PrimaryButton>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <p className="flex items-start gap-2 text-xs text-muted">
          <LockIcon width={14} height={14} className="mt-px shrink-0 text-slate-500" />
          <span>
            <span className="font-semibold text-ink">Institutional Cryptographic Vault</span> • Session protected by
            AES-256 multi-tenant ledger shielding.
          </span>
        </p>
      </div>
    </AuthLayout>
  );
}
