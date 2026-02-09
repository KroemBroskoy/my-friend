'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import { createClient } from '@/lib/supabase/client';
import FriendCard from '../components/directory/FriendCard';
import { Loader2, Heart, Users, Image as ImageIcon, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function WishlistPage() {
  const [favorites, setFavorites] = useState<{ friends: any[], memories: any[] }>({ friends: [], memories: [] });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchFavorites() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return setLoading(false);

        const { data, error } = await supabase
          .from('favorites')
          .select(`
            friend_id,
            memory_id,
            friends (*),
            memories (*)
          `)
          .eq('user_id', user.id);

        if (error) throw error;

        type FavoriteRow = { friend_id?: string; memory_id?: string; friends?: unknown; memories?: unknown };
        const friends = data.filter((item: FavoriteRow) => item.friend_id).map((item: FavoriteRow) => item.friends);
        const memories = data.filter((item: FavoriteRow) => item.memory_id).map((item: FavoriteRow) => item.memories);

        setFavorites({ friends, memories });
      } catch (err) {
        console.error('Error fetching favorites:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFavorites();
  }, []);

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <div className="mb-12">
            <h1 className="text-3xl lg:text-5xl font-black tracking-tighter text-white mb-4 leading-tight">
              មនុស្សដែល <span className="text-rose-500">អ្នកស្រឡាញ់!</span>
            </h1>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="animate-spin text-rose-500 mb-4" size={40} />
              <p className="text-zinc-500 font-bold">កំពុងរៀបចំបញ្ជី...</p>
            </div>
          ) : (
            <div className="space-y-20">
              {/* Favorite Friends */}
              <section>
                <div className="flex items-center gap-4 mb-8">
                  <h2 className="text-2xl font-black text-white tracking-tight">មិត្តភក្តិ</h2>
                  <div className="h-px flex-1 bg-white/10"></div>
                  <span className="text-xs font-black text-zinc-500 uppercase tracking-widest">{favorites.friends.length} នាក់</span>
                </div>
                
                {favorites.friends.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {favorites.friends.map(friend => (
                      <FriendCard key={friend.id} friend={friend} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white/5 backdrop-blur-2xl rounded-[48px] p-16 text-center border border-dashed border-white/10 group">
                    <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
                      <Users className="text-zinc-700" size={32} />
                    </div>
                    <h3 className="text-xl font-black text-white mb-2">មិនទាន់មានមិត្តភក្តិក្នុងបញ្ជីទេ</h3>
                    <p className="text-zinc-500 max-w-xs mx-auto mb-8">ចាប់ផ្តើមបន្ថែមមិត្តភក្តិដែលអ្នកស្រឡាញ់ទៅក្នុងបញ្ជីពិសេសនេះ។</p>
                    <Link href="/directory" className="inline-flex items-center gap-2 bg-white text-black px-8 py-3 rounded-2xl font-black text-sm hover:bg-indigo-600 hover:text-white transition-all">
                      ស្វែងរកមិត្តភក្តិ <ArrowRight size={16} />
                    </Link>
                  </div>
                )}
              </section>

              {/* Favorite Memories */}
              <section>
                <div className="flex items-center gap-4 mb-8">
                  <h2 className="text-2xl font-black text-white tracking-tight">ការចងចាំ</h2>
                  <div className="h-px flex-1 bg-white/10"></div>
                  <span className="text-xs font-black text-zinc-500 uppercase tracking-widest">{favorites.memories.length} កន្លែង</span>
                </div>

                {favorites.memories.length > 0 ? (
                  <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
                    {favorites.memories.map((memory) => (
                      <Link 
                        key={memory.id} 
                        href={`/memories/${memory.id}`}
                        className="block break-inside-avoid bg-white/5 backdrop-blur-xl rounded-[32px] overflow-hidden border border-white/10 shadow-sm hover:shadow-2xl transition-all duration-500 group"
                      >
                        <div className="relative">
                          <img src={memory.main_image_url} className="w-full h-auto object-cover" alt="" />
                          <div className="absolute top-4 right-4 bg-rose-500 text-white p-2 rounded-full shadow-lg">
                            <Heart size={14} fill="currentColor" />
                          </div>
                        </div>
                        <div className="p-8">
                          <h3 className="text-xl font-black text-white group-hover:text-rose-500 transition-colors">{memory.title}</h3>
                          <p className="text-zinc-500 text-sm mt-2 line-clamp-2">{memory.description}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white/5 backdrop-blur-2xl rounded-[48px] p-16 text-center border border-dashed border-white/10 group">
                    <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500">
                      <ImageIcon className="text-zinc-700" size={32} />
                    </div>
                    <h3 className="text-xl font-black text-white mb-2">មិនទាន់មានការចងចាំក្នុងបញ្ជីទេ</h3>
                    <p className="text-zinc-500 max-w-xs mx-auto mb-8">រក្សាទុកគ្រាដ៏ផ្អែមល្ហែមរបស់អ្នក ដើម្បីមើលវាម្តងទៀតនៅទីនេះ។</p>
                    <Link href="/memories" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black text-sm hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
                      រុករកការចងចាំ <Sparkles size={16} />
                    </Link>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
