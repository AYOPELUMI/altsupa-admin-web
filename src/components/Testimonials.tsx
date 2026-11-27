import React from 'react';
import Reveal from './Reveal';

const TESTIMONIALS = [
  { quote: 'An utterly seamless experience. They handled everything — discreetly and professionally.', author: 'A. Kensington' },
  { quote: 'Concierge service that understands privacy and speed. Highly recommended.', author: 'L. Morgan' },
  { quote: 'From plane to villa in perfect comfort. The team is impeccable.', author: 'R. Davenport' },
];

export default function Testimonials() {
  return (
    <div className="relative">
      <div className="grid md:grid-cols-3 gap-6">
        {TESTIMONIALS.map((t, i) => (
          <Reveal key={i} delay={i * 80}>
            <div className="p-6 bg-gradient-to-tr from-white/3 to-white/5 border border-white/6 rounded-lg transform transition hover:-translate-y-1 hover:shadow-lg">
              <p className="text-gray-200">“{t.quote}”</p>
              <div className="mt-4 text-sm text-gray-400">— {t.author}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
