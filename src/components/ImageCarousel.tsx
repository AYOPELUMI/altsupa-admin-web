import React, { useRef, useEffect, useState } from 'react';

const IMAGES = [
  '/images/hero-1.jpg',
  '/images/hero-2.jpg',
  '/images/hero-3.jpg',
  '/images/hero-4.jpg',
  '/images/hero-5.jpg',
  '/images/hero-6.jpg',
  '/images/hero-7.jpg'
];

export default function ImageCarousel() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const [userInteracting, setUserInteracting] = useState(false);
  const interactionTimer = useRef<number | null>(null);
  const scrollDebounce = useRef<number | null>(null);

  // scroll to current index
  useEffect(() => {
    // if the user is interacting (scrolling or dragging), don't force-scroll
    if (userInteracting) return;
    const node = slideRefs.current[index];
    const container = containerRef.current;
    if (!node || !container) return;
    // avoid forcing scroll if the carousel isn't visible on the page
    const cRect = container.getBoundingClientRect();
    const visibleHeight = Math.min(cRect.bottom, window.innerHeight) - Math.max(cRect.top, 0);
    const visibleRatio = visibleHeight > 0 && cRect.height > 0 ? visibleHeight / cRect.height : 0;
    // only auto-scroll slides into view when at least ~25% of the carousel is visible
    if (visibleRatio > 0.25) {
      // compute horizontal offset so the slide is centered in the container without touching vertical scroll
      const nodeRect = node.getBoundingClientRect();
      const offset = nodeRect.left - cRect.left - (cRect.width - nodeRect.width) / 2;
      container.scrollTo({ left: container.scrollLeft + offset, behavior: 'smooth' });
    }
  }, [index, userInteracting]);

  // autoplay using index
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      // don't advance while user interacting
      if (!userInteracting) setIndex((s) => (s + 1) % IMAGES.length);
    }, 2500);
    return () => clearInterval(t);
  }, [paused, userInteracting]);

  const prev = () => setIndex((s) => (s - 1 + IMAGES.length) % IMAGES.length);
  const next = () => setIndex((s) => (s + 1) % IMAGES.length);

  // helper: set userInteracting true while pointer/touch events are active and clear after timeout
  const markInteraction = () => {
    setUserInteracting(true);
    if (interactionTimer.current) window.clearTimeout(interactionTimer.current);
    interactionTimer.current = window.setTimeout(() => {
      setUserInteracting(false);
      interactionTimer.current = null;
    }, 600);
  };

  // pause autoplay temporarily when user uses controls
  const pauseForControls = (ms = 5000) => {
    setPaused(true);
    if (interactionTimer.current) window.clearTimeout(interactionTimer.current);
    interactionTimer.current = window.setTimeout(() => {
      setPaused(false);
      interactionTimer.current = null;
    }, ms);
  };

  // on scroll, debounce and set nearest index
  const onScroll = () => {
    if (scrollDebounce.current) window.clearTimeout(scrollDebounce.current);
    scrollDebounce.current = window.setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;
      const children = slideRefs.current;
      let nearest = 0;
      let nearestDist = Infinity;
      const containerRect = container.getBoundingClientRect();
      children.forEach((c, i) => {
        if (!c) return;
        const rect = c.getBoundingClientRect();
        const dist = Math.abs(rect.left + rect.width / 2 - (containerRect.left + containerRect.width / 2));
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = i;
        }
      });
      setIndex(nearest);
      scrollDebounce.current = null;
    }, 120);
  };

  return (
    <div className="relative">
      <div ref={containerRef} className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth rounded-2xl border border-white/6 scrollbar-hide overflow-anchor-none">
        {IMAGES.map((src, i) => (
          <div key={i} ref={(el) => { slideRefs.current[i] = el; return; }} onPointerDown={markInteraction} onTouchStart={markInteraction} onMouseDown={markInteraction} className={`snap-center flex-shrink-0 w-full rounded overflow-hidden bg-black/5 h-72 md:h-[28rem] lg:h-[36rem] flex items-center justify-center ${i === index ? 'ring-1 ring-amber-400/20' : ''}`}>
            <img src={src} alt={`gallery-${i}`} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" loading="lazy" />
          </div>
        ))}
      </div>      <div className="absolute inset-y-0 left-3 flex items-center">
        <button onClick={() => { prev(); pauseForControls(); }} aria-label="Previous" className="bg-black/40 text-white rounded-full p-2 hover:scale-105 transform transition">
          ‹
        </button>
      </div>
      <div className="absolute inset-y-0 right-3 flex items-center">
        <button onClick={() => { next(); pauseForControls(); }} aria-label="Next" className="bg-black/40 text-white rounded-full p-2 hover:scale-105 transform transition">
          ›
        </button>
      </div>

      {/* indicators */}
      <div className="mt-3 flex items-center justify-center gap-2">
        {IMAGES.map((_, i) => (
          <button
            key={i}
            onClick={() => { setIndex(i); /* don't pause autoplay for indicator clicks */ }}
            aria-label={`Go to slide ${i + 1}`}
            className={`w-3 h-3 rounded-full transition-colors ${i === index ? 'bg-amber-400' : 'bg-white/30 hover:bg-white/50'}`}
          />
        ))}
      </div>
    </div>
  );
}
