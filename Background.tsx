"use client";

/**
 * Fixed cinematic background for the whole app:
 * deep-space base + drifting aurora blobs + twinkling starfield + faint grid.
 * Purely decorative (aria-hidden, pointer-events disabled).
 */

import { useMemo } from "react";

interface Star {
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
  bright: boolean;
}

function buildStars(count: number): Star[] {
  // Deterministic pseudo-random starfield (stable across renders).
  const stars: Star[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      top: `${(rand() * 100).toFixed(2)}%`,
      left: `${(rand() * 100).toFixed(2)}%`,
      size: rand() > 0.85 ? 3 : 2,
      delay: `${(rand() * 4).toFixed(2)}s`,
      duration: `${(3 + rand() * 4).toFixed(2)}s`,
      bright: rand() > 0.6,
    });
  }
  return stars;
}

export function Background() {
  const stars = useMemo(() => buildStars(70), []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#05070f]"
    >
      {/* Aurora blobs */}
      <div className="nova-aurora-a absolute -top-[20%] -left-[15%] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.16),transparent_62%)] blur-3xl" />
      <div className="nova-aurora-b absolute top-[10%] -right-[20%] h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle_at_center,rgba(167,139,250,0.15),transparent_62%)] blur-3xl" />
      <div className="nova-aurora-c absolute -bottom-[25%] left-[15%] h-[50vmax] w-[50vmax] rounded-full bg-[radial-gradient(circle_at_center,rgba(240,171,252,0.1),transparent_62%)] blur-3xl" />

      {/* Starfield */}
      {stars.map((star, i) => (
        <span
          key={i}
          className={`nova-twinkle absolute rounded-full ${
            star.bright ? "bg-cyan-200/80" : "bg-slate-200/70"
          }`}
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}

      {/* Faint grid + vignette */}
      <div
        className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.05)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,black,transparent)]"
        style={{ backgroundSize: "64px 64px" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(2,4,10,0.75))]" />
    </div>
  );
}
