'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Users, ArrowRight, Plus } from 'lucide-react';
import Link from 'next/link';

type GroupWithCount = { id?: string; name: string; color_code?: string; count: number };

export default function GroupsPage() {
  const [groups, setGroups] = useState<GroupWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      try {
        // Check if user is admin
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();
          setIsAdmin(profile?.role === 'admin');
        }

        const { data: groupsData, error: groupsError } = await supabase
          .from('groups')
          .select('*')
          .order('name');

        if (groupsError) throw groupsError;

        // Fetch member counts for each group
        const { data: friendsData } = await supabase.from('friends').select('circle');
        
        const groupsWithCounts: GroupWithCount[] = groupsData?.map((group: { name: string }) => ({
          ...group,
          count: friendsData?.filter((f: { circle: string }) => f.circle === group.name).length || 0
        })) || [];

        setGroups(groupsWithCounts);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          
          <div className="flex items-center justify-between mb-16">
            <h1 className="text-2xl lg:text-3xl font-black tracking-tighter text-white leading-tight">
              ក្រុម <span className="text-indigo-600">មិត្តភក្តិ</span>
            </h1>
            {isAdmin && (
              <Link 
                href="/admin/groups"
                className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
              >
                <Plus size={20} /> បន្ថែមក្រុម
              </Link>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
              <p className="text-zinc-500 font-bold">កំពុងរៀបចំក្រុម...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {groups.map((group) => (
                <Link 
                  key={group.id} 
                  href={`/groups/${encodeURIComponent(group.name)}`}
                  className="group relative block h-48 rounded-[32px] overflow-hidden transition-all duration-500 hover:scale-[1.02] shadow-2xl"
                >
                  <div className="absolute inset-0 opacity-20 transition-opacity group-hover:opacity-30" style={{ backgroundColor: group.color_code }}></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-[#050505]/80 to-[#050505]"></div>
                  <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl border border-white/10 group-hover:border-white/20 transition-colors duration-500 rounded-[32px]"></div>

                  <div className="relative h-full p-8 flex flex-col justify-between z-10">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xl transition-transform duration-500 group-hover:scale-110" style={{ backgroundColor: group.color_code }}>
                        <Users size={20} />
                      </div>
                      <div className="w-8 h-8 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center text-zinc-500 group-hover:text-white group-hover:bg-indigo-600 transition-all duration-500">
                        <ArrowRight size={16} />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-black text-white tracking-tight mb-0.5">{group.name}</h3>
                      <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest">
                        {group.count} សមាជិក
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
