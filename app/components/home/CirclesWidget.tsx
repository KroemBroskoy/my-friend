'use client';

import React, { useEffect, useState } from 'react';
import { Users, ChevronRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function CirclesWidget() {
  const [circles, setCircles] = useState([
    { name: 'សាកលវិទ្យាល័យ', count: 0, color: 'bg-blue-500', key: 'សាកលវិទ្យាល័យ' },
    { name: 'វិទ្យាល័យ', count: 0, color: 'bg-purple-500', key: 'វិទ្យាល័យ' },
    { name: 'ការងារ', count: 0, color: 'bg-emerald-500', key: 'ការងារ' },
    { name: 'អ្នកលេងហ្គេម', count: 0, color: 'bg-orange-500', key: 'អ្នកលេងហ្គេម' },
  ]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchCircleStats() {
      const { data } = await supabase.from('friends').select('circle');
      
      if (data) {
        const counts = data.reduce((acc: any, curr: any) => {
          acc[curr.circle] = (acc[curr.circle] || 0) + 1;
          return acc;
        }, {});

        setCircles(prev => prev.map(c => ({
          ...c,
          count: counts[c.key] || 0
        })));
      }
    }
    fetchCircleStats();
  }, []);

  return (
    <div className="relative group h-full rounded-[40px] overflow-hidden shadow-2xl">
      {/* 1. Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-[#050505] to-purple-600/10 pointer-events-none"></div>
      
      {/* 2. Glass Layer */}
      <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl border border-white/10 group-hover:border-indigo-500/20 transition-colors duration-500 rounded-[40px] pointer-events-none"></div>

      {/* 3. Content Layer - Brought to front with z-10 */}
      <div className="relative h-full p-8 flex flex-col z-10">
        <div className="flex items-center justify-between mb-8">
          <h4 className="font-black text-xl text-white flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <Users size={20} />
            </div>
            ក្រុមរបស់អ្នក
          </h4>
        </div>

        <div className="space-y-3 flex-1">
          {circles.map((circle, i) => (
            <Link 
              key={i} 
              href={`/groups/${encodeURIComponent(circle.key)}`}
              className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl group/item hover:bg-white/10 hover:border-white/10 transition-all duration-300 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-2.5 h-2.5 rounded-full ${circle.color} shadow-[0_0_10px_rgba(0,0,0,0.5)]`}></div>
                <span className="font-bold text-sm text-zinc-300 group-hover/item:text-white transition-colors">{circle.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-black text-zinc-500 bg-black/20 px-2.5 py-1 rounded-lg border border-white/5 group-hover/item:text-indigo-400 group-hover/item:border-indigo-500/30 transition-all">
                  {circle.count}
                </span>
                <ChevronRight size={14} className="text-zinc-600 group-hover/item:text-white transition-all" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
