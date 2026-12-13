import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { Checkbox, FormError, PasswordField, PrimaryButton, StepProgress } from "../../components/auth/FormControls";
import PasswordStrengthMeter from "../../components/auth/PasswordStrengthMeter";
import { ArrowLeftIcon, CheckCircleIcon, KeyIcon, LockIcon } from "../../components/auth/icons";
import { isPasswordValid } from "../../lib/validation";
import { resetPassword } from "../../services/auth";

type ResetState = { resetToken?: string } | null;

export default function ResetPassword() {
  const navigate = useNavigate();
  const state = useLocation().state as ResetState;
  const resetToken = state?.resetToken;

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [signOutEverywhere, setSignOutEverywhere] = useState(true);
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  // Only reachable after a verified code.
  if (!resetToken) return <Navigate to="/forgot-password" replace />;

  const matches = confirm.length > 0 && confirm === password;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next = {
      password: isPasswordValid(password) ? undefined : "Password doesn't meet all the requirements below.",
      confirm: confirm === password ? undefined : "Passwords don't match.",
    };
    setErrors(next);
    if (next.password || next.confirm) return;

    setLoading(true);
    try {
      await resetPassword(resetToken!, password, signOutEverywhere);
      navigate("/sign-in", { replace: true });
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Reset Password" variant="card">
      <StepProgress label="Credential Update" step={3} total={3} right="100% Complete" />

      <h1 className="mt-6 text-2xl font-bold tracking-tight">Reset your password</h1>
      <p className="mt-1 text-sm text-muted">
        Your verification code has been confirmed. Create a strong, new master password for your LedgerCraft
        workspace.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <FormError message={errors.form} />

        <div>
          <PasswordField
            compactLabel
            label="New Master Password"
            aside="8+ chars required"
            autoComplete="new-password"
            placeholder="Enter a new password"
            icon={<KeyIcon />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            autoFocus
          />
          <PasswordStrengthMeter password={password} variant="detailed" />
        </div>

        <PasswordField
          compactLabel
          label="Confirm New Password"
          aside={
            matches ? (
              <span className="inline-flex items-center gap-1 font-medium text-brand-600">
                <CheckCircleIcon width={12} height={12} /> Passwords match
              </span>
            ) : undefined
          }
          autoComplete="new-password"
          placeholder="Re-enter the new password"
          icon={<LockIcon />}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />

        <div className="rounded-lg bg-slate-50 p-3 ring-1 ring-slate-200">
          <Checkbox
            label={<span className="font-semibold">Sign out of all other active sessions and devices</span>}
            description="Revokes API tokens, mobile biometric sessions, and web ledger connections across all subsidiaries."
            checked={signOutEverywhere}
            onChange={(e) => setSignOutEverywhere(e.target.checked)}
          />
        </div>

        <PrimaryButton loading={loading}>Update Password &amp; Sign In</PrimaryButton>
      </form>

      <p className="mt-5 text-center">
        <Link to="/sign-in" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeftIcon width={14} height={14} /> Cancel and back to Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
