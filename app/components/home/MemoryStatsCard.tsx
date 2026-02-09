'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { Plus, Loader2 } from 'lucide-react';

export default function MemoryStatsCard() {
  const [count, setCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. Fetch Memory Count
        const { count: memCount } = await supabase
          .from('memories')
          .select('*', { count: 'exact', head: true });
        setCount(memCount || 0);

        // 2. Check if user is admin (More robust check)
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', session.user.id)
            .single();
          
          setIsAdmin(profile?.role === 'admin');
        }
      } catch (err) {
        console.error('Error fetching memory stats:', err);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="group relative block h-64 rounded-[40px] overflow-hidden transition-all duration-500 hover:scale-[1.02] shadow-2xl">
      
      {/* 1. Gradient Background (Matches Site Orbs) */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 via-[#050505] to-purple-600/20 pointer-events-none"></div>
      
      {/* 2. Glass Layer */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl border border-white/10 group-hover:border-indigo-500/20 transition-colors duration-500 rounded-[40px] pointer-events-none"></div>

      {/* 3. Content Layer */}
      <div className="relative h-full p-10 flex flex-col justify-between z-10">
        
        <div className="flex justify-between items-start">
          <Link href="/memories" className="text-3xl font-black text-white tracking-tighter hover:text-indigo-400 transition-colors">កត់ត្រាទុក</Link>
          {isAdmin && (
            <Link 
              href="/memories/new"
              className="relative z-20 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-indigo-700 hover:scale-110 transition-all cursor-pointer"
              title="បន្ថែមការចងចាំថ្មី"
            >
              <Plus size={20} />
            </Link>
          )}
        </div>

        <div className="flex items-end justify-between">
          <Link href="/memories" className="block">
            <p className="text-zinc-400 text-sm font-medium mb-1">ការចងចាំសរុប</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
              <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">បានរក្សាទុកយ៉ាងសុវត្ថិភាព</p>
            </div>
          </Link>
          
          <div className="text-right relative">
            <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full animate-pulse"></div>
            <span className="relative text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white via-indigo-300 to-purple-400">
              {count}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
