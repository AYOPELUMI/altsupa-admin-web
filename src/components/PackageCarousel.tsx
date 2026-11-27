import React, { useRef } from 'react';

export default function PackageCarousel({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!ref.current) return;
    const width = ref.current.clientWidth;
    ref.current.scrollBy({ left: dir === 'left' ? -width : width, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div className="absolute -left-2 top-1/2 transform -translate-y-1/2 z-10">
        <button onClick={() => scroll('left')} aria-label="scroll left" className="rounded-full bg-white/5 p-2">
          ‹
        </button>
      </div>

      <div className="overflow-x-auto scroll-smooth scrollbar-hide" ref={ref}>
        <div className="flex gap-4 px-2 py-4 snap-x snap-mandatory">
          {React.Children.map(children, (child, i) => (
            <div className="snap-start flex-shrink-0 w-[320px]">{child}</div>
          ))}
        </div>
      </div>

      <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 z-10">
        <button onClick={() => scroll('right')} aria-label="scroll right" className="rounded-full bg-white/5 p-2">
          ›
        </button>
      </div>
    </div>
  );
}
