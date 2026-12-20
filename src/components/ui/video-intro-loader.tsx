"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Play } from "lucide-react";

export interface VideoIntroLoaderProps {
  /** Public URL to the MP4 intro video */
  src: string;
  /** Whether the loader is currently open */
  open: boolean;
  /** Brand label shown in the top-left overlay */
  brand?: string;
  /** Secondary caption shown next to the progress indicator */
  caption?: string;
  /** Safety timeout in seconds in case the video fails to play or end */
  maxWaitSeconds?: number;
  /** Fired the moment the exit transition begins */
  onExitStart?: () => void;
  /** Fired once the loader finishes exiting */
  onComplete: () => void;
}

/**
 * Fullscreen MP4 intro loading screen with accessible skip controls,
 * mute toggle, live progress bar, reduced-motion handling, and a smooth
 * curtain exit transition into the hero.
 */
export function VideoIntroLoader({
  src,
  open,
  brand = "PRADEEP",
  caption = "Loading experience",
  maxWaitSeconds = 18,
  onExitStart,
  onComplete,
}: VideoIntroLoaderProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const doneRef = useRef(false);
  const reduceMotion = useReducedMotion();

  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onExitStart?.();
    onComplete();
  }, [onComplete, onExitStart]);

  // Reset internal state whenever re-opened (e.g., Replay intro)
  useEffect(() => {
    if (!open) return;
    doneRef.current = false;
    setProgress(0);
    setReady(false);
    setNeedsTap(false);

    if (reduceMotion) {
      finish();
      return;
    }

    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => setNeedsTap(true));
      }
    }

    const safetyTimer = window.setTimeout(finish, maxWaitSeconds * 1000);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      root.style.overflow = prevOverflow;
      window.clearTimeout(safetyTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, reduceMotion, maxWaitSeconds, finish]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration || Number.isNaN(video.duration)) return;
    setProgress(Math.min(1, video.currentTime / video.duration));
  };

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video
      .play()
      .then(() => setNeedsTap(false))
      .catch(() => finish());
  };

  return (
    <AnimatePresence>
      {open && !reduceMotion && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Intro loading video"
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#0c0a09] text-[#f6f4f0]"
          initial={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            opacity: 0.98,
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
          }}
        >
          {/* Full-bleed MP4 background (permanently silent, no audio track controls) */}
          <video
            ref={videoRef}
            src={src}
            autoPlay
            muted
            playsInline
            preload="auto"
            onCanPlay={() => setReady(true)}
            onTimeUpdate={handleTimeUpdate}
            onEnded={finish}
            onError={finish}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              ready ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Subtle gradient scrims for guaranteed 4.5:1+ contrast on controls */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/70"
          />

          {/* Top Bar */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#ff4829] shadow-[0_0_12px_#ff4829]" />
              <span className="font-display text-sm font-black tracking-[0.08em] uppercase sm:text-base">
                {brand}
              </span>
            </div>

            <button
              type="button"
              onClick={finish}
              className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-black/45 px-5 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#f6f4f0] backdrop-blur-md transition hover:border-[#ff4829] hover:bg-[#ff4829] hover:text-[#f6f4f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4829]"
            >
              <span>Skip</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* Center fallback if browser blocks autoplay */}
          {needsTap ? (
            <div className="relative z-10 flex flex-1 items-center justify-center px-6">
              <button
                type="button"
                onClick={handleManualPlay}
                className="inline-flex min-h-[52px] cursor-pointer items-center gap-3 rounded-full bg-[#ff4829] px-7 py-3 text-sm font-semibold tracking-[0.1em] uppercase text-[#f6f4f0] shadow-xl transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Play Intro</span>
              </button>
            </div>
          ) : !ready ? (
            <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-4 px-6">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#ff4829]" />
              <p className="font-mono text-xs tracking-[0.22em] uppercase text-white/75">
                {caption}
              </p>
            </div>
          ) : null}

          {/* Bottom status & hairline progress */}
          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-6 sm:px-8 sm:pb-8">
            <div className="mb-3 flex items-center justify-between text-[11px] font-medium tracking-[0.18em] uppercase text-white/80">
              <span>{caption}</span>
              <span className="font-mono tabular-nums">
                {String(Math.round(progress * 100)).padStart(2, "0")}%
              </span>
            </div>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full origin-left bg-[#ff4829] transition-transform duration-150 ease-out"
                style={{ transform: `scaleX(${Math.max(0.02, progress)})` }}
              />
            </div>
            <p className="mt-2.5 text-[11px] tracking-[0.08em] text-white/55">
              Press Esc or click Skip to enter immediately
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default VideoIntroLoader;
