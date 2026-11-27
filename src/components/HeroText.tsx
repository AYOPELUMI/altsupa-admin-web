"use client";
import React from 'react';
import Reveal from './Reveal';
import { motion } from 'framer-motion';

export default function HeroText({ onPrimaryClick }: { onPrimaryClick?: () => void }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white py-5 lg:py-3">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ x: -40, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} transition={{ duration: 0.7 }} viewport={{ once: true }}>
            <Reveal>
              <div className="flex items-center gap-4 mb-4">
                {/* <img src="/logo/darker%20logo.png" alt="VVIP logo" className="w-10 h-10 object-contain rounded-sm" /> */}
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight transform transition duration-700">
                  VVIP FastTrack
                </h1>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <p className="mt-6 text-lg text-gray-300 max-w-xl opacity-95">
                Bespoke concierge, security and mobility services for high-net-worth individuals. Experience
                privacy-forward, on-demand support with a single elegant interface.
              </p>
            </Reveal>

            <Reveal delay={160}>
              <div className="mt-8 flex gap-4">
                <a
                  href="/login"
                  onClick={() => { if (onPrimaryClick) onPrimaryClick(); }}
                  className="inline-flex items-center justify-center rounded-md bg-amber-500 px-6 py-3 text-base font-medium text-black hover:bg-amber-400 transform transition duration-150 hover:scale-105 active:scale-100"
                >
                  View Packages
                </a>

                <a
                  href="/login"
                  className="inline-flex items-center justify-center rounded-md border border-gray-700 px-6 py-3 text-base font-medium text-gray-200 hover:bg-gray-800 transform transition duration-150 hover:-translate-y-0.5"
                >
                  Login
                </a>
              </div>
            </Reveal>
          </motion.div>

          <div className="hidden lg:flex justify-end">
            <motion.div initial={{ x: 40, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} transition={{ duration: 0.7 }} viewport={{ once: true }}>
              <Reveal delay={200}>
                <div className="w-full max-w-md bg-gradient-to-tr from-white/5 to-white/3 border border-white/5 rounded-2xl p-6 transform transition duration-700 hover:scale-102 hover:shadow-2xl">
                  <h3 className="text-xl font-semibold text-white">Premium care, tailored</h3>
                  <p className="mt-3 text-sm text-gray-300">Choose a package and we will assign the right team for your request.</p>

                  <dl className="mt-6 space-y-4">
                    {[
                      { num: '1', color: 'bg-amber-500', title: 'Concierge', desc: 'Personalized lifestyle support and reservations.' },
                      { num: '2', color: 'bg-rose-500', title: 'Security', desc: 'Discreet, vetted protection teams.' },
                      { num: '3', color: 'bg-sky-500', title: 'Mobility', desc: 'Chauffeurs and secure transport.' },
                    ].map((item, idx) => (
                      <div key={idx} className="group flex items-start gap-4">
                        <div className={`flex-none w-10 h-10 rounded-full ${item.color} flex items-center justify-center text-black font-bold transform transition duration-200 group-hover:scale-110`}>{item.num}</div>
                        <div>
                          <dt className="text-sm font-medium transition-colors duration-200 group-hover:font-bold group-hover:text-white">{item.title}</dt>
                          <dd className="text-xs text-gray-300 transition-colors duration-200 group-hover:text-gray-100">{item.desc}</dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                </div>
              </Reveal>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
