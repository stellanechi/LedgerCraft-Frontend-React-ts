import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/auth/AuthLayout";
import { FormError, InfoNote, PrimaryButton, StepProgress } from "../../components/auth/FormControls";
import OtpInput from "../../components/auth/OtpInput";
import { ArrowLeftIcon, ClockIcon, LockIcon, PencilIcon } from "../../components/auth/icons";
import { requestPasswordReset, verifyResetCode } from "../../services/auth";

const CODE_LENGTH = 6;
const CODE_TTL_SECONDS = 5 * 60;
const RESEND_COOLDOWN_SECONDS = 60;

type RecoveryState = { email?: string; sessionId?: string } | null;

function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return [left, setLeft] as const;
}

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function VerifyCode() {
  const navigate = useNavigate();
  const state = useLocation().state as RecoveryState;
  const email = state?.email;
  const [sessionId, setSessionId] = useState(state?.sessionId ?? "");

  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [expiresIn, setExpiresIn] = useCountdown(CODE_TTL_SECONDS);
  const [resendIn, setResendIn] = useCountdown(RESEND_COOLDOWN_SECONDS);

  // This page only makes sense after requesting a code.
  if (!email) return <Navigate to="/forgot-password" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (code.length !== CODE_LENGTH) {
      setError(`Enter all ${CODE_LENGTH} digits of the code.`);
      return;
    }
    if (expiresIn <= 0) {
      setError("This code has expired. Request a new one.");
      return;
    }
    setError(undefined);
    setLoading(true);
    try {
      const { resetToken } = await verifyResetCode(email!, code);
      navigate("/reset-password", { state: { resetToken } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setError(undefined);
    try {
      const res = await requestPasswordReset(email!);
      setSessionId(res.sessionId);
      setCode("");
      setExpiresIn(CODE_TTL_SECONDS);
      setResendIn(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout
      title="Verification Code"
      backTo="/forgot-password"
      variant="card"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <Link to="/sign-in" className="inline-flex items-center gap-1.5 font-medium hover:text-ink">
            <ArrowLeftIcon width={14} height={14} /> Return to Sign In
          </Link>
          <div className="flex gap-4">
            <a href="#" className="hover:text-ink">Terms of Service</a>
            <a href="#" className="hover:text-ink">Privacy Shield</a>
            <a href="#" className="hover:text-ink">Help Desk</a>
          </div>
        </div>
      }
    >
      <StepProgress
        label="Security Verification"
        step={2}
        total={3}
        right={sessionId && <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px]">Session ID: {sessionId}</span>}
      />

      <h1 className="mt-6 text-2xl font-bold tracking-tight">Enter verification code</h1>
      <p className="mt-1 text-sm text-muted">
        We have dispatched a secure {CODE_LENGTH}-digit confirmation code to{" "}
        <span className="font-semibold text-ink">{email}</span>. Please enter it below to confirm your identity.
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <Link to="/forgot-password" className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline">
          <PencilIcon width={12} height={12} /> Change email address
        </Link>
        <span className="inline-flex items-center gap-1.5 text-muted">
          <span className="size-1.5 rounded-full bg-brand-500" /> Ledger: Awaiting verification
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
            One-time security token ({CODE_LENGTH} digits)
          </p>
          <OtpInput
            value={code}
            onChange={(v) => {
              setCode(v);
              if (error) setError(undefined);
            }}
            length={CODE_LENGTH}
            error={!!error}
            disabled={loading}
            autoFocus
          />
        </div>

        <FormError message={error} />

        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 text-xs ring-1 ring-slate-200">
          <span className="inline-flex items-center gap-1.5 text-muted">
            <ClockIcon width={14} height={14} className="text-brand-600" />
            {expiresIn > 0 ? (
              <>
                Code expires in <span className="font-semibold text-ink tabular-nums">{mmss(expiresIn)}</span>
              </>
            ) : (
              <span className="font-semibold text-red-600">Code expired</span>
            )}
          </span>
          <span className="text-right">
            <span className="block text-muted">Didn't receive code?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendIn > 0 || resending}
              className="font-semibold text-brand-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
            >
              {resending ? "Sending…" : resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
            </button>
          </span>
        </div>

        <PrimaryButton loading={loading} disabled={code.length !== CODE_LENGTH}>
          Verify &amp; Continue
        </PrimaryButton>
      </form>

      <div className="mt-5">
        <InfoNote icon={<LockIcon width={14} height={14} />} tone="slate">
          <p className="font-semibold text-ink">FIPS-140-3 Level 3 Verification Engine</p>
          Time-based one-time authorization tokens expire after 5 minutes. Excessive invalid attempts freeze account
          activity for 30 minutes.
        </InfoNote>
      </div>
    </AuthLayout>
  );
}
