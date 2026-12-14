import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroImage from "../../assets/auth-image.png";
import {
  ArrowLeftIcon,
  ChatIcon,
  ChevronDownIcon,
  GlobeIcon,
  VaultIcon,
} from "./icons";

/**
 * Photo shown behind the left brand panel. Importing it lets Vite bundle it
 * with a hashed URL, so it also works in production builds. For a sharp
 * result on retina screens the source should be at least ~1200px wide.
 */
const CURRENT_YEAR = new Date().getFullYear();

type AuthLayoutProps = {
  /** Browser tab title, e.g. "Sign In". */
  title: string;
  /** Where the "Back" link goes. "history" goes to the previous page. Hidden when omitted. */
  backTo?: string | "history";
  /** Small progress dots in the top bar. */
  dots?: { current: number; total: number };
  children: ReactNode;
  /** Content pinned to the bottom of the right panel. */
  footer?: ReactNode;
  /** "card" puts the form in a raised card on a tinted background (recovery flow). */
  variant?: "plain" | "card";
};

export default function AuthLayout({
  title,
  backTo,
  dots,
  children,
  footer,
  variant = "plain",
}: AuthLayoutProps) {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `${title} • LedgerCraft`;
  }, [title]);

  return (
    <div className="flex min-h-full bg-white">
      <BrandPanel />

      <main
        className={`relative flex min-h-screen flex-1 flex-col ${variant === "card" ? "bg-slate-50" : ""}`}
      >
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          {backTo === "history" ? (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className={backClass}
            >
              <ArrowLeftIcon /> Back
            </button>
          ) : backTo ? (
            <Link to={backTo} className={backClass}>
              <ArrowLeftIcon /> Back
            </Link>
          ) : (
            <MobileLogo />
          )}

          <div className="flex items-center gap-4">
            {dots && <StepDots {...dots} />}
            <LanguageSelect />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-6 pb-10 sm:px-10">
          <div
            className={
              variant === "card"
                ? "w-full max-w-md rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
                : "w-full max-w-md"
            }
          >
            {children}
          </div>
        </div>

        {footer && (
          <div className="px-6 pb-20 sm:pr-24 sm:pb-6 sm:pl-10">{footer}</div>
        )}

        <button
          type="button"
          aria-label="Chat with support"
          className="fixed right-5 bottom-5 grid size-11 place-items-center rounded-full bg-brand-600 text-white shadow-lg transition hover:bg-brand-700"
        >
          <ChatIcon width={18} height={18} />
        </button>
      </main>
    </div>
  );
}

const backClass =
  "inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink";

function BrandPanel() {
  return (
    <aside className="relative hidden w-[42%] max-w-[560px] shrink-0 overflow-hidden bg-brand-900 text-white lg:flex lg:flex-col">
      {/* Rendered as an <img> (not a CSS background) so the browser decodes and
          scales it at full quality. The panel is capped near the photo's
          native width to avoid stretching it. */}
      <img
        src={heroImage}
        alt=""
        aria-hidden
        decoding="async"
        className="absolute inset-0 size-full object-cover object-[center_30%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,51,45,0.35)_0%,rgba(7,51,45,0.1)_40%,rgba(4,24,21,0.92)_100%)]"
      />

      <div className="relative flex items-start justify-between p-8">
        <Logo />
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide ring-1 ring-white/20 backdrop-blur">
          USD / NGN
        </span>
      </div>

      <div className="relative mt-auto p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ring-1 ring-white/20 backdrop-blur">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          USD &amp; NGN Multi-Ledger
        </span>
        <h2 className="mt-4 max-w-md text-3xl leading-tight font-bold xl:text-4xl">
          Track every Naira &amp; Dollar with absolute precision.
        </h2>
        <p className="mt-3 max-w-md text-sm text-white/75">
          Institutional dual-currency accounting engineered for founders, remote
          professionals, and high-growth African enterprises.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/60">
          <span>© {CURRENT_YEAR} LedgerCraft Inc. All rights reserved.</span>
          <a href="#" className="hover:text-white">
            Help Center
          </a>
          <a href="#" className="hover:text-white">
            Terms of Service
          </a>
          <a href="#" className="hover:text-white">
            Privacy Policy
          </a>
        </div>
      </div>
    </aside>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-lg bg-white/15 ring-1 ring-white/25">
        <VaultIcon width={18} height={18} />
      </span>
      <div className="leading-tight">
        <p className="text-sm font-semibold">LedgerCraft</p>
        <p className="text-[10px] tracking-widest text-white/60 uppercase">
          Treasury Infrastructure
        </p>
      </div>
    </div>
  );
}

function MobileLogo() {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 lg:invisible">
      <span className="grid size-7 place-items-center rounded-md bg-brand-600 text-white">
        <VaultIcon width={14} height={14} />
      </span>
      LedgerCraft
    </span>
  );
}

function StepDots({ current, total }: { current: number; total: number }) {
  return (
    <div
      className="flex items-center gap-1.5"
      aria-label={`Step ${current} of ${total}`}
    >
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all ${
            i + 1 === current ? "w-5 bg-brand-600" : "w-1.5 bg-slate-300"
          }`}
        />
      ))}
    </div>
  );
}

function LanguageSelect() {
  return (
    <label className="relative inline-flex items-center gap-1.5 text-xs font-medium text-muted">
      <GlobeIcon width={14} height={14} />
      <select
        aria-label="Language"
        defaultValue="en-US"
        className="cursor-pointer appearance-none bg-transparent pr-4 focus:outline-none"
      >
        <option value="en-US">English (US)</option>
        <option value="en-GB">English (UK)</option>
        <option value="fr">Français</option>
      </select>
      <ChevronDownIcon
        width={12}
        height={12}
        className="pointer-events-none absolute right-0"
      />
    </label>
  );
}
