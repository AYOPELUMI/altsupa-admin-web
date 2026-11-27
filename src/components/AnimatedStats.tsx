"use client";
import React, { useEffect, useRef } from 'react';
import Reveal from './Reveal';

function animateCount(el: HTMLElement, to: number, duration = 1200) {
  const startTime = performance.now();
  const tick = (t: number) => {
    const elapsed = t - startTime;
    const progress = Math.min(1, elapsed / duration);
    const value = Math.floor(progress * to);
    el.textContent = String(value);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export default function AnimatedStats({ items }: { items: Array<{ label: string; value: number }> }) {
  const refs = useRef<Array<HTMLDivElement | null>>([]);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
      {items.map((it, i) => (
        <Reveal key={i} delay={i * 80} onReveal={() => {
          const el = refs.current[i];
          if (el) animateCount(el, it.value);
        }}>
          <div className="text-center">
            <div ref={(el) => { refs.current[i] = el as HTMLDivElement | null; return; }} className="text-3xl font-extrabold">0</div>
            <div className="text-sm text-gray-300 mt-1">{it.label}</div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
