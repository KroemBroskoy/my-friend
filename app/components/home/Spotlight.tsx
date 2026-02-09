'use client';

import React, { useEffect, useState } from 'react';
import { Heart, MapPin, ExternalLink, Loader2, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function Spotlight() {
  const [featuredFriends, setFeaturedFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [configError, setConfigError] = useState(false);

  useEffect(() => {
    async function getFeatured() {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        setConfigError(true);
        setLoading(false);
        return;
      }

      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from('friends')
          .select('*')
          .eq('is_featured', true)
          .limit(2);

        if (error) throw error;
        setFeaturedFriends(data || []);
      } catch (err) {
        console.error('Error fetching featured friends:', err);
      } finally {
        setLoading(false);
      }
    }

    getFeatured();
  }, []);

  if (configError) {
    return (
      <div className="pt-32 pb-12 container mx-auto px-4">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-center gap-4 text-amber-800">
          <AlertCircle size={24} />
          <div>
            <p className="font-bold">ខ្វះការកំណត់ Supabase</p>
            <p className="text-sm">សូមបង្កើតឯកសារ <code>.env.local</code> នៅក្នុងគម្រោងរបស់អ្នក។</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-[500px] flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <section className="pt-32 pb-12 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <h2 className="text-xs font-black uppercase tracking-[0.4em] text-indigo-600 mb-6">ចំណុចលេចធ្លោ</h2>
            <h3 className="text-5xl lg:text-8xl font-black tracking-tighter dark:text-white leading-[1.1]">
              មិត្តភក្តិ <br /> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">
                ពិសេសៗ។
              </span>
            </h3>
          </div>
          <div className="max-w-xs text-zinc-500 font-medium text-lg leading-relaxed border-l-2 border-indigo-500/20 pl-6">
            ការជ្រើសរើសមិត្តភក្តិដែលមានឥទ្ធិពលបំផុតក្នុងដំណើរជីវិតរបស់ខ្ញុំនាពេលថ្មីៗនេះ។
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {featuredFriends.length > 0 ? (
            featuredFriends.map((friend) => (
              <div key={friend.id} className="group relative h-[550px] rounded-[50px] overflow-hidden shadow-2xl transition-all duration-500 hover:shadow-indigo-500/10">
                <img 
                  src={friend.avatar_url || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=800&fit=crop'} 
                  alt={friend.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90"></div>
                
                <div className="absolute inset-0 p-12 flex flex-col justify-end">
                  <div className="flex items-center gap-4 mb-6">
                    <span className="px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white bg-indigo-600 shadow-lg shadow-indigo-600/20">
                      {friend.closeness_level >= 4 ? 'មិត្តជិតស្និទ្ធបំផុត' : 'មិត្តភក្តិជិតស្និទ្ធ'}
                    </span>
                    <div className="flex items-center gap-2 text-white/70 text-xs font-bold uppercase tracking-widest">
                      <MapPin size={14} className="text-indigo-400" /> {friend.location || 'មិនស្គាល់ទីតាំង'}
                    </div>
                  </div>
                  
                  <h4 className="text-5xl font-black text-white mb-4 tracking-tight leading-tight">
                    {friend.name} <br />
                    {friend.nickname && <span className="text-white/30 font-medium text-3xl italic">"{friend.nickname}"</span>}
                  </h4>
                  
                  <div className="flex items-center gap-6 mt-8 translate-y-8 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                    <Link href={`/directory/${friend.id}`} className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-3xl font-black text-sm hover:bg-indigo-600 hover:text-white transition-all shadow-xl">
                      មើលព័ត៌មានលម្អិត <ExternalLink size={18} />
                    </Link>
                    <button className="w-14 h-14 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center text-white hover:text-rose-500 hover:bg-white/20 transition-all">
                      <Heart size={24} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 bg-zinc-100 dark:bg-zinc-900 rounded-[50px] p-24 text-center border border-dashed border-zinc-200 dark:border-zinc-800">
              <p className="text-zinc-500 font-black text-xl">មិនទាន់មានមិត្តភក្តិពិសេសនៅឡើយទេ។ <br /> <span className="text-indigo-500 text-sm font-bold uppercase tracking-widest mt-4 block">សូមបន្ថែមនៅក្នុងផ្ទាំងគ្រប់គ្រង!</span></p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
