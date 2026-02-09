'use client';

import React, { useEffect, useState } from 'react';
import { Gift, ChevronRight, Loader2, Cake } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function BirthdayCard() {
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchBirthdays() {
      try {
        const { data, error } = await supabase
          .from('friends')
          .select('id, name, birthday, avatar_url')
          .not('birthday', 'is', null);

        if (error) throw error;

        const today = new Date();
        const currentYear = today.getFullYear();

        const processed = data.map((f: any) => {
          const birthDate = new Date(f.birthday);
          const nextBirthday = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
          
          if (nextBirthday < today) {
            nextBirthday.setFullYear(currentYear + 1);
          }

          const diffTime = Math.abs(nextBirthday.getTime() - today.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          return {
            ...f,
            daysLeft: diffDays,
            formattedDate: birthDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          };
        })
        .sort((a: any, b: any) => a.daysLeft - b.daysLeft)
        .slice(0, 3);

        setUpcoming(processed);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchBirthdays();
  }, []);

  return (
    <div className="relative group h-full rounded-[40px] overflow-hidden shadow-2xl">
      {/* 1. Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-[#050505] to-purple-600/10"></div>
      
      {/* 2. Glass Layer */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl border border-white/10 group-hover:border-indigo-500/20 transition-colors duration-500 rounded-[40px]"></div>

      {/* 3. Content Layer */}
      <div className="relative h-full p-8 flex flex-col z-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <Gift size={20} />
            </div>
            <div>
              <h4 className="font-black text-xl text-white tracking-tight">ថ្ងៃខួបកំណើត</h4>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">ការអបអរសាទរខាងមុខ</p>
            </div>
          </div>
          <Link href="/birthdays" className="text-zinc-500 hover:text-white transition-colors">
            <ChevronRight size={24} />
          </Link>
        </div>

        <div className="space-y-4 flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="animate-spin text-indigo-500" size={24} />
            </div>
          ) : upcoming.length > 0 ? (
            upcoming.map((person) => (
              <Link key={person.id} href={`/birthdays/${person.id}`} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl group/item hover:bg-white/10 hover:border-white/10 transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img 
                      src={person.avatar_url || `https://i.pravatar.cc/150?u=${person.id}`} 
                      className="w-14 h-14 rounded-xl object-cover border border-white/10 group-hover/item:border-indigo-500 transition-all" 
                      alt="" 
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-indigo-600 border border-[#050505] rounded-full flex items-center justify-center shadow-lg">
                      <Cake size={8} className="text-white" />
                    </div>
                  </div>
                  <div>
                    <h5 className="font-black text-sm text-white group-hover/item:text-indigo-400 transition-colors leading-tight">{person.name}</h5>
                    <p className="text-indigo-400 text-sm font-black uppercase tracking-widest mt-1">{person.formattedDate}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 bg-black/20 px-2 py-1 rounded-md border border-white/5">
                    នៅសល់ {person.daysLeft} ថ្ងៃ
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-center text-zinc-500 text-sm py-10">មិនទាន់មានថ្ងៃខួបកំណើតខាងមុខទេ។</p>
          )}
        </div>

        <Link href="/admin/friends" className="block w-full mt-8 py-4 bg-white/5 border border-white/5 rounded-2xl text-center text-xs font-black uppercase tracking-[0.2em] text-zinc-400 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all duration-500">
          មើលប្រតិទិនពេញ
        </Link>
      </div>
    </div>
  );
}
