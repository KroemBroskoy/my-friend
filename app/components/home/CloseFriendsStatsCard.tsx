'use client';

import React, { useEffect, useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function CloseFriendsStatsCard() {
  const [count, setCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      // 1. Get count of close friends
      const { count: friendCount } = await supabase
        .from('friends')
        .select('*', { count: 'exact', head: true })
        .gte('closeness_level', 4);
      
      setCount(friendCount || 0);

      // 2. Check if user is admin
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        
        setIsAdmin(profile?.role === 'admin');
      }
    }
    fetchData();
  }, []);

  // If admin, link to add new friend. If not, link to directory.
  const href = isAdmin ? '/admin/friends/new' : '/directory';

  return (
    <Link href={href} className="group relative block h-64 rounded-[40px] overflow-hidden transition-all duration-500 hover:scale-[1.02] shadow-2xl">
      
      {/* 1. Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-rose-600/10 via-[#050505] to-indigo-600/10"></div>
      
      {/* 2. Glass Layer */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl border border-white/10 group-hover:border-rose-500/30 transition-colors duration-500 rounded-[40px]"></div>

      {/* 3. Content Layer */}
      <div className="relative h-full p-10 flex flex-col justify-between z-10">
        
        <div className="flex justify-between items-start">
          <h4 className="text-3xl font-black text-white tracking-tighter">មិត្តជិតស្និទ្ធ</h4>
          {isAdmin && (
            <div className="bg-white/10 p-2 rounded-full group-hover:bg-rose-500 group-hover:text-white transition-all">
              <Plus size={20} />
            </div>
          )}
        </div>

        <div className="flex items-end justify-between">
          <div>
            <p className="text-zinc-400 text-sm font-medium mb-1">មិត្តភក្តិស្នូល</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
              <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">
                {isAdmin ? 'ចុចដើម្បីបន្ថែមថ្មី' : 'ប្រព័ន្ធគាំទ្ររបស់អ្នក'}
              </p>
            </div>
          </div>
          
          <div className="text-right relative">
            <div className="absolute inset-0 bg-rose-500/20 blur-2xl rounded-full animate-pulse"></div>
            <div className="flex items-baseline gap-1 relative">
              <span className="text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white via-rose-300 to-pink-500">
                {count}
              </span>
              <span className="text-sm font-black text-rose-500 uppercase tracking-widest">នាក់</span>
            </div>
          </div>
        </div>

      </div>
    </Link>
  );
}
