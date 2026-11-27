"use client";
import React, { useRef, useEffect, PropsWithChildren } from 'react';

type RevealProps = PropsWithChildren<{ className?: string; delay?: number; onReveal?: () => void }>

export default function Reveal({ children, className = '', delay = 0, onReveal }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          el.classList.add('opacity-100', 'translate-y-0');
          if (onReveal) onReveal();
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.15 });
    el.classList.add('opacity-0', 'translate-y-6', 'transition-all', 'duration-700');
    if (delay) {
      // apply via inline style to allow staggered entrance
      (el.style as any).transitionDelay = `${delay}ms`;
    }
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);

  return <div ref={ref} className={`${className}`}>{children}</div>;
}
