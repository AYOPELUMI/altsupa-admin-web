"use client";
import React from 'react';
import Reveal from './Reveal';

type Package = {
  id: string;
  name: string;
  price: string;
  highlights: string[];
  color?: string;
};

export default function PackageCard({ pkg }: { pkg: Package }) {
  return (
    <Reveal>
      <div className="group relative rounded-2xl border border-white/6 bg-gradient-to-b from-white/5 to-white/3 p-6 transform transition duration-300 hover:scale-102 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-white">{pkg.name}</h3>
          <p className="mt-1 text-sm text-gray-300">{pkg.price}</p>
        </div>
  <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${pkg.color ?? 'bg-amber-500'} text-black font-bold transform transition duration-300 group-hover:scale-110`}>PK</div>
      </div>

      <ul className="mt-4 space-y-2 text-sm text-gray-300">
        {pkg.highlights.map((h, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="mt-1 inline-block w-2 h-2 rounded-full bg-amber-400" />
            <span>{h}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between">
        <a href="/login" className="text-sm font-medium text-amber-400">Select</a>
        <span className="text-xs text-gray-400">Starting {pkg.price}</span>
      </div>
      </div>
    </Reveal>
  );
}
