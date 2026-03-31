"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Video fijo a todo el viewport + velo oscuro + trama (grilla + grano).
 */
export default function LoginVideoBackground() {
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const src =
    process.env.NEXT_PUBLIC_LOGIN_BG_VIDEO?.trim() || "/videos/login-bg.mp4";
  const poster = process.env.NEXT_PUBLIC_LOGIN_BG_POSTER?.trim();

  useEffect(() => {
    const el = videoRef.current;
    if (!el || videoFailed) return;
    el.defaultMuted = true;
    el.muted = true;
    el.play().catch(() => {});
  }, [src, videoFailed]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) el.pause();
      else el.play().catch(() => {});
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [src, videoFailed]);

  const handleVideoError = () => {
    const el = videoRef.current;
    if (el?.error?.code === 1) return;
    setVideoFailed(true);
  };

  // Grano SVG muy liviano (data URI)
  const noiseSvg =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-mantto-bg"
      aria-hidden
    >
      {!videoFailed && (
        <video
          ref={videoRef}
          key={src}
          className="absolute left-1/2 top-1/2 min-h-full min-w-full -translate-x-1/2 -translate-y-1/2 object-cover"
          style={{
            width: "100vw",
            height: "100vh",
            maxWidth: "none",
          }}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={poster || undefined}
          onError={handleVideoError}
        >
          <source src={src} type="video/mp4" />
        </video>
      )}

      {/* Base oscura + vignette (más sutil, menos “video crudo”) */}
      <div
        className={cn(
          "absolute inset-0 bg-black/72",
          videoFailed && "bg-mantto-bg"
        )}
      />
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/55",
          videoFailed && "hidden"
        )}
      />

      {/* Trama: grilla fina */}
      <div
        className={cn(
          "absolute inset-0 opacity-[0.35]",
          videoFailed && "opacity-20"
        )}
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)
          `,
          backgroundSize: "28px 28px",
        }}
      />

      {/* Trama: grano / film grain */}
      <div
        className="absolute inset-0 mix-blend-overlay opacity-[0.14]"
        style={{ backgroundImage: noiseSvg }}
      />

      {/* Leve bruma para unificar */}
      <div className="absolute inset-0 bg-mantto-bg/[0.08]" />
    </div>
  );
}
