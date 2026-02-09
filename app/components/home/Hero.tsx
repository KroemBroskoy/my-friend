'use client';

import React from 'react';
import { ArrowRight, Zap } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-zinc-950 py-20 lg:py-32">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#3b82f6,transparent_50%)]"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 text-blue-400 px-4 py-2 rounded-full text-sm font-bold mb-8 animate-fade-in">
            <Zap size={16} fill="currentColor" />
            SUMMER SALE IS LIVE - UP TO 60% OFF
          </div>
          
          <h1 className="text-5xl lg:text-8xl font-black text-white tracking-tight mb-8 leading-[0.9]">
            FUTURE OF <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-400">
              SHOPPING
            </span> IS HERE.
          </h1>
          
          <p className="text-xl text-zinc-400 mb-10 max-w-xl leading-relaxed">
            Experience the next generation of e-commerce. Sleek design, lightning fast performance, and curated collections just for you.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95">
              Shop Collection <ArrowRight size={20} />
            </button>
            <button className="bg-white/10 hover:bg-white/20 text-white backdrop-blur-md px-8 py-4 rounded-full font-bold text-lg transition-all">
              View Deals
            </button>
          </div>
        </div>
      </div>

      {/* Floating Product Preview (Decorative) */}
      <div className="hidden lg:block absolute top-1/2 right-0 -translate-y-1/2 w-1/3 h-[600px] bg-gradient-to-l from-blue-600/20 to-transparent rounded-l-full blur-3xl"></div>
    </section>
  );
}
