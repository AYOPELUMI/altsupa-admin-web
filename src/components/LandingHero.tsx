"use client";
import React from 'react';
import ImageCarousel from './ImageCarousel';

export default function LandingHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <ImageCarousel />
      </div>
    </section>
  );
}
