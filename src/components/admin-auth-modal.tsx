"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { ADMIN_EMAIL, getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";

interface AdminAuthModalProps {
  open: boolean;
  onClose: () => void;
}

type Mode = "signin" | "reset";

function friendlyAuthError(code?: string): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password. Make sure the user exists in Firebase Auth or use Forgot Password.";
    case "auth/operation-not-allowed":
      return "Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication > Sign-in method.";
    case "auth/configuration-not-found":
      return "Firebase Authentication is not initialized yet for this project. Open Firebase Console > Authentication and click Get Started, then enable Email/Password.";
    case "auth/unauthorized-domain":
      return "This domain (localhost) is not authorized in Firebase Console > Authentication > Settings > Authorized domains.";
    case "auth/invalid-api-key":
      return "Invalid Firebase API key. Double-check NEXT_PUBLIC_FIREBASE_API_KEY in .env.local.";
    case "auth/user-disabled":
      return "This admin account is disabled in Firebase Authentication.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    default:
      return `Authentication failed${code ? ` (${code})` : ""}. Verify your Firebase Auth settings.`;
  }
}

export function AdminAuthModal({ open, onClose }: AdminAuthModalProps) {
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setNotice(null);
    setPassword("");
    setMode("signin");
    setEmail(ADMIN_EMAIL);

    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isFirebaseConfigured) {
      setError(
        "Firebase is not connected yet. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local and restart the dev server."
      );
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) return;

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (cred.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        setError(`Only the authorized admin (${ADMIN_EMAIL}) can manage content.`);
        await auth.signOut();
        setLoading(false);
        return;
      }
      setNotice("Signed in with Firebase Authentication.");
      window.setTimeout(() => onClose(), 550);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(friendlyAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!isFirebaseConfigured) {
      setError(
        "Firebase is not connected yet. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local to send real reset emails."
      );
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) return;

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      setNotice(
        `A password reset link has been sent to ${ADMIN_EMAIL} via Firebase Authentication. Check your inbox (and spam folder).`
      );
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setError(friendlyAuthError(code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-auth-title"
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#171412]/72 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#171412]/15 bg-[#fbf9f5] p-6 text-[#171412] shadow-[0_30px_90px_-30px_rgba(0,0,0,0.5)] sm:p-8"
            initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#efe9df] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff4829]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Firebase Auth
                </span>
                <h2
                  id="admin-auth-title"
                  className="font-display text-2xl font-bold tracking-[-0.03em] text-[#171412] sm:text-3xl"
                >
                  {mode === "signin" ? "Admin Login" : "Reset Password"}
                </h2>
                <p className="mt-1 text-sm text-[#5f5956]">
                  {mode === "signin"
                    ? "Sign in to manage live projects, ideas, and certificates."
                    : `Send a password reset link directly to ${ADMIN_EMAIL}.`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin login dialog"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#171412]/15 text-[#171412] transition hover:bg-[#171412] hover:text-[#f6f4f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!isFirebaseConfigured && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#ff4829]/30 bg-[#ff4829]/8 p-3.5 text-xs leading-relaxed text-[#171412]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4829]" />
                <span>
                  Firebase keys are not set yet. Copy{" "}
                  <code className="rounded bg-[#efe9df] px-1 py-0.5 font-mono text-[11px]">
                    .env.local.example
                  </code>{" "}
                  to{" "}
                  <code className="rounded bg-[#efe9df] px-1 py-0.5 font-mono text-[11px]">
                    .env.local
                  </code>{" "}
                  with your Firebase Web App config and create the admin user in
                  Firebase Auth.
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-600/25 bg-red-600/8 p-3.5 text-xs leading-relaxed text-red-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-700/25 bg-emerald-600/10 p-3.5 text-xs leading-relaxed text-emerald-950"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>{notice}</span>
              </div>
            )}

            {mode === "signin" ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#5f5956]"
                  >
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5f5956]" />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#171412]/18 bg-[#f6f4f0] py-2.5 pr-4 pl-10 font-mono text-xs text-[#171412] transition focus:border-[#ff4829] focus:outline-none focus:ring-2 focus:ring-[#ff4829]/25 sm:text-sm"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="admin-password"
                      className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#5f5956]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setNotice(null);
                        setMode("reset");
                      }}
                      className="cursor-pointer font-mono text-[11px] font-medium text-[#ff4829] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5f5956]" />
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter Firebase admin password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#171412]/18 bg-[#f6f4f0] py-2.5 pr-12 pl-10 text-sm text-[#171412] transition focus:border-[#ff4829] focus:outline-none focus:ring-2 focus:ring-[#ff4829]/25"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#5f5956] transition hover:bg-[#efe9df] hover:text-[#171412]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171412] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f6f4f0] transition hover:bg-[#ff4829] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]"
                >
                  <KeyRound className="h-4 w-4" />
                  <span>{loading ? "Signing in..." : "Sign in to Admin"}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div className="rounded-xl border border-[#171412]/12 bg-[#f6f4f0] p-4">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#5f5956]">
                    Reset link destination
                  </p>
                  <p className="mt-1 flex items-center gap-2 font-mono text-sm font-medium text-[#171412]">
                    <Mail className="h-4 w-4 text-[#ff4829]" />
                    <span>{ADMIN_EMAIL}</span>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#ff4829] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#f6f4f0] transition hover:bg-[#e53d21] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]"
                >
                  <Mail className="h-4 w-4" />
                  <span>{loading ? "Sending link..." : "Send Reset Link"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setNotice(null);
                    setMode("signin");
                  }}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full border border-[#171412]/18 px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#171412] transition hover:border-[#171412]"
                >
                  Back to Login
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
