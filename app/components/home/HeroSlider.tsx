'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, MapPin, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function HeroSlider() {
  const [slides, setSlides] = useState<any[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const { data, error } = await supabase
          .from('friends')
          .select('*')
          .eq('is_featured', true)
          .limit(5);
        
        if (error) throw error;
        setSlides(data || []);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => setCurrent(current === slides.length - 1 ? 0 : current + 1);
  const prevSlide = () => setCurrent(current === 0 ? slides.length - 1 : current - 1);

  if (loading) return <div className="h-[500px] lg:h-[700px] bg-zinc-900 animate-pulse rounded-[40px] mx-4 mt-32"></div>;
  if (slides.length === 0) return null;

  return (
    <section className="relative pt-32 pb-8 px-4 overflow-hidden">
      <div className="container mx-auto relative h-[500px] lg:h-[700px] 3xl:h-[850px] rounded-[40px] lg:rounded-[60px] overflow-hidden shadow-2xl group">
        
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === current ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 z-0'
            }`}
          >
            <img
              src={slide.cover_url || slide.avatar_url || 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1600&q=80'}
              className="w-full h-full object-cover"
              alt=""
            />
            
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>

            <div className="absolute inset-0 flex items-center">
              <div className="px-8 lg:px-24 max-w-5xl">
                <div className={`transition-all duration-1000 delay-300 ${index === current ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
                  <div className="inline-flex items-center gap-2.5 bg-indigo-600 text-white px-5 py-2.5 rounded-full text-[12px] lg:text-[14px] font-black uppercase tracking-[0.2em] mb-8 shadow-xl shadow-indigo-600/20">
                    <Sparkles size={16} className="animate-pulse" /> មិត្តភក្តិពិសេស
                  </div>
                  
                  <div className="mb-12">
                    <h1 className="text-4xl lg:text-7xl 3xl:text-8xl font-black text-white tracking-tighter leading-[1.2] uppercase">
                      {slide.name}
                    </h1>
                  </div>

                  <p className="text-zinc-300 text-sm lg:text-base font-medium max-w-2xl mb-10 leading-relaxed line-clamp-2">
                    {slide.bio || "មិត្តភាពគឺជាទ្រព្យសម្បត្តិដ៏មានតម្លៃបំផុត។ រីករាយនឹងរាល់ការចងចាំដែលយើងបានបង្កើតជាមួយគ្នា។"}
                  </p>

                  <div className="flex flex-wrap items-center gap-6">
                    <Link 
                      href={`/directory/${slide.id}`}
                      className="bg-white text-black px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-3 hover:bg-indigo-600 hover:text-white transition-all shadow-xl hover:scale-105"
                    >
                      មើលព័ត៌មាន <ArrowRight size={18} />
                    </Link>
                    <div className="flex items-center gap-4 text-white/80">
                      <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/10">
                        <MapPin size={18} className="text-indigo-400" />
                        <span className="font-bold text-sm uppercase tracking-widest">{slide.location || 'ផែនដី'}</span>
                      </div>
                      <div className="flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/10">
                        <Heart size={18} className="text-rose-500 fill-rose-500" />
                        <span className="font-bold text-sm uppercase tracking-widest">កម្រិត {slide.closeness_level}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={prevSlide}
          className="absolute left-8 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-white/20"
        >
          <ChevronLeft size={32} />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-8 top-1/2 -translate-y-1/2 z-20 p-4 bg-white/5 backdrop-blur-xl border border-white/10 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-white/20"
        >
          <ChevronRight size={32} />
        </button>

        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex gap-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === current ? 'w-12 bg-indigo-500' : 'w-3 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
