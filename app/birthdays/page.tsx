'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import { createClient } from '@/lib/supabase/client';
import { 
  Gift, 
  Calendar as CalendarIcon, 
  Loader2,
  Search,
  Cake,
  MapPin,
  ArrowRight,
  X
} from 'lucide-react';
import Link from 'next/link';

export default function BirthdaysPage() {
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const supabase = createClient();

  useEffect(() => {
    async function fetchFriends() {
      try {
        const { data, error } = await supabase
          .from('friends')
          .select('*')
          .order('birthday');
        
        if (error) throw error;
        setFriends(data || []);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFriends();
  }, []);

  const months = [
    'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
    'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'
  ];

  const groupedFriends = months.map((month, index) => {
    const friendsInMonth = friends.filter((f: any) => {
      if (!f.birthday) return false;
      const birthMonth = new Date(f.birthday).getMonth();
      return birthMonth === index && f.name.toLowerCase().includes(searchQuery.toLowerCase());
    });
    return { month, friends: friendsInMonth };
  });

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-tighter text-white mb-4 leading-tight">
                ថ្ងៃខួបកំណើត <span className="text-indigo-600">មិត្តភក្តិ</span>
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input 
                  type="text" 
                  placeholder="ស្វែងរកថ្ងៃខួបកំណើត..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm text-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              {searchQuery !== '' && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="bg-white/5 text-zinc-400 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all border border-white/10"
                >
                  <X size={18} /> សម្អាត
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
              <p className="text-zinc-500 font-bold">កំពុងពិនិត្យប្រតិទិន...</p>
            </div>
          ) : (
            <div className="space-y-16">
              {groupedFriends.map((group, i) => (
                group.friends.length > 0 && (
                  <div key={i} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center gap-4 mb-8">
                      <h2 className="text-2xl font-black text-white tracking-tight">ខែ{group.month}</h2>
                      <div className="h-px flex-1 bg-white/10"></div>
                      <span className="text-xs font-black text-zinc-500 uppercase tracking-widest">{group.friends.length} នាក់</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {group.friends.map((friend: any) => (
                        <Link 
                          key={friend.id} 
                          href={`/birthdays/${friend.id}`}
                          className="group bg-white/5 backdrop-blur-xl p-6 rounded-[32px] border border-white/10 shadow-sm hover:shadow-xl transition-all duration-500 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <img 
                                src={friend.avatar_url || `https://i.pravatar.cc/150?u=${friend.id}`} 
                                className="w-16 h-16 rounded-2xl object-cover border-2 border-white/10 shadow-md group-hover:scale-105 transition-transform"
                                alt="" 
                              />
                              <div className="absolute -top-2 -right-2 bg-indigo-600 text-white p-1.5 rounded-lg shadow-lg">
                                <Cake size={12} />
                              </div>
                            </div>
                            <div>
                              <h4 className="font-black text-white group-hover:text-indigo-600 transition-colors">{friend.name}</h4>
                              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">
                                {new Date(friend.birthday).toLocaleDateString('km-KH', { month: 'short', day: 'numeric' })}
                              </p>
                            </div>
                          </div>
                          <ArrowRight size={18} className="text-zinc-700 group-hover:text-indigo-600 transition-colors" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          )}

          {!loading && friends.length === 0 && (
            <div className="text-center py-20 bg-white/5 backdrop-blur-xl rounded-[40px] border border-dashed border-white/10">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <Cake className="text-zinc-700" size={32} />
              </div>
              <h3 className="text-xl font-black text-white mb-2">រកមិនឃើញថ្ងៃខួបកំណើតទេ</h3>
              <p className="text-zinc-500 max-w-xs mx-auto">សូមបន្ថែមមិត្តភក្តិជាមួយនឹងថ្ងៃខួបកំណើតរបស់ពួកគេនៅក្នុងផ្ទាំងគ្រប់គ្រង។</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
