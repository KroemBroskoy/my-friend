'use client';

import React, { useEffect, useState } from 'react';
import Navbar from "./components/layout/Navbar";
import HeroSlider from "./components/home/HeroSlider";
import BirthdayCard from "./components/home/BirthdayCard";
import MemoryStatsCard from "./components/home/MemoryStatsCard";
import CloseFriendsStatsCard from "./components/home/CloseFriendsStatsCard";
import { ArrowRight, Heart, Users, Gift, Sparkles, Cake, PartyPopper } from "lucide-react";
import Link from "next/link";
import { createClient } from '@/lib/supabase/client';

export default function Home() {
  const [upcomingBirthdays, setUpcomingBirthdays] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchBirthdays() {
      const { data } = await supabase.from('friends').select('id, name, avatar_url, birthday');
      if (data) {
        const today = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);

        const upcoming = data.filter((f: { birthday?: string; id: string; name: string; avatar_url?: string }) => {
          if (!f.birthday) return false;
          const bday = new Date(f.birthday);
          const thisYearBday = new Date(today.getFullYear(), bday.getMonth(), bday.getDate());
          return thisYearBday >= today && thisYearBday <= nextWeek;
        });
        setUpcomingBirthdays(upcoming);
      }
    }
    fetchBirthdays();
  }, []);

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main>
        <HeroSlider />

        <div className="container mx-auto px-4 py-12">
          <div className="space-y-12">
            
            {/* Birthday Reminder Banner */}
            {upcomingBirthdays.length > 0 && (
              <div className="relative group animate-in fade-in slide-in-from-top-4 duration-1000">
                <div className="absolute inset-0 bg-gradient-to-r from-rose-500/20 via-purple-500/20 to-indigo-500/20 blur-3xl opacity-50 group-hover:opacity-80 transition-opacity"></div>
                <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-8 lg:p-10 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden shadow-2xl">
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <div className="w-16 h-16 bg-rose-500/20 rounded-2xl flex items-center justify-center text-rose-500 border border-rose-500/20 animate-bounce">
                        <Cake size={32} />
                      </div>
                      <div className="absolute -top-2 -right-2 text-amber-400 animate-pulse">
                        <PartyPopper size={20} />
                      </div>
                    </div>
                    <div>
                      <h2 className="text-2xl lg:text-3xl font-black text-white tracking-tighter mb-1">រីករាយថ្ងៃកំណើត!</h2>
                      <p className="text-zinc-400 font-medium text-sm lg:text-base">សប្តាហ៍នេះមានមិត្តភក្តិមានថ្ងៃពិសេស កុំភ្លេចជូនពរពួកគេផង!</p>
                    </div>
                  </div>
                  <div className="flex -space-x-4">
                    {upcomingBirthdays.map((f, i) => (
                      <Link key={f.id} href={`/directory/${f.id}`} className="relative group/avatar">
                        <img 
                          src={f.avatar_url || `https://i.pravatar.cc/100?u=${f.id}`} 
                          className="w-14 h-14 rounded-2xl border-4 border-[#030712] object-cover hover:scale-110 hover:z-10 transition-all shadow-xl"
                          title={f.name}
                          alt="" 
                        />
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-black px-2 py-1 rounded-md opacity-0 group-hover/avatar:opacity-100 transition-opacity whitespace-nowrap">
                          {f.name}
                        </div>
                      </Link>
                    ))}
                  </div>
                  <Link href="/birthdays" className="bg-rose-600 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-rose-700 transition-all shadow-xl shadow-rose-600/20 flex items-center gap-2">
                    មើលទាំងអស់ <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            )}

            {/* --- REFACTORED HERO CARD BLOCK --- */}
            <div className="relative group">
              <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
              <div className="absolute top-0 -right-4 w-72 h-72 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
              <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

              <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-[40px] p-10 lg:p-16 shadow-2xl relative overflow-hidden">
                <div className="relative z-10 max-w-5xl">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md p-4 rounded-full flex items-center justify-center text-white border border-white/30 shadow-xl animate-pulse">
                      <Heart size={32} fill="currentColor" className="text-rose-500" />
                    </div>
                    <h1 className="text-4xl lg:text-6xl font-black tracking-tighter text-white leading-tight drop-shadow-[0_2px_10px_rgba(255,255,255,0.3)]">
                      បញ្ជីមិត្តភក្ដិរបស់ខ្ញុំ
                    </h1>
                  </div>
                  <p className="text-gray-200 text-lg lg:text-2xl mb-12 font-medium leading-relaxed opacity-90">
                    រក្សាទុកនូវរាល់ការចងចាំ និងមិត្តភាពដ៏មានតម្លៃបំផុតរបស់អ្នកនៅក្នុងទីកន្លែងតែមួយ! <br />
                    អបអរសាទររាល់ពេលវេលាដែលយើងបានចំណាយជាមួយគ្នា!
                  </p>
                  <div className="flex flex-wrap gap-6">
                    <Link href="/directory" className="bg-white text-black px-10 py-4 rounded-full font-black flex items-center gap-3 hover:bg-indigo-600 hover:text-white transition-all shadow-2xl hover:scale-105 active:scale-95 text-base">
                      បើកបញ្ជីមិត្តភក្តិ <ArrowRight size={20} />
                    </Link>
                    <Link href="/memories" className="bg-white/10 backdrop-blur-md text-white px-10 py-4 rounded-full font-black border border-white/20 hover:bg-white/20 transition-all text-base shadow-xl">
                      វិចិត្រសាល
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="space-y-8">
                <MemoryStatsCard />
              </div>
              <div className="h-full">
                <CloseFriendsStatsCard />
              </div>
              <div className="h-full">
                <BirthdayCard />
              </div>
            </div>

          </div>
        </div>
      </main>

      <footer className="py-20 border-t border-white/5 mt-20">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Users className="text-black" size={16} />
            </div>
            <span className="text-xl font-black tracking-tighter text-white">មិត្តភក្តិខ្ញុំ</span>
          </div>
          <p className="text-zinc-500 text-sm font-medium">បង្កើតឡើងដោយក្ដីស្រឡាញ់សម្រាប់មនុស្សដែលធ្វើឱ្យជីវិតមានន័យ។</p>
        </div>
      </footer>
    </div>
  );
}
