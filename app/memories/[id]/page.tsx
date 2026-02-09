'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../../components/layout/Navbar';
import { 
  Loader2, 
  MapPin, 
  Calendar, 
  Users, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight,
  Heart
} from 'lucide-react';
import Link from 'next/link';

export default function MemoryDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [memory, setMemory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        // Fetch memory
        const { data, error } = await supabase
          .from('memories')
          .select(`
            *,
            memory_participants (
              friend_id,
              friends (id, name, avatar_url)
            )
          `)
          .eq('id', id)
          .single();

        if (error) throw error;
        setMemory(data);

        // Check if favorite
        if (user) {
          const { data: fav } = await supabase
            .from('favorites')
            .select('*')
            .eq('user_id', user.id)
            .eq('memory_id', id)
            .single();
          if (fav) setIsFavorite(true);
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const toggleFavorite = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert('សូមចូលប្រើដើម្បីរក្សាទុកការចងចាំ!');

    if (isFavorite) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('memory_id', id);
      setIsFavorite(false);
    } else {
      await supabase.from('favorites').insert([{ user_id: user.id, memory_id: id }]);
      setIsFavorite(true);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
  if (!memory) return <div className="min-h-screen flex flex-col items-center justify-center text-white"><h1 className="text-2xl font-black mb-4">រកមិនឃើញការចងចាំទេ</h1><Link href="/memories" className="text-indigo-500 font-bold hover:underline">ត្រឡប់ក្រោយ</Link></div>;

  const images = memory.gallery_images || [memory.main_image_url];

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-zinc-500 hover:text-indigo-600 font-bold transition-colors group">
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> ត្រឡប់ក្រោយ
            </button>
            <button 
              onClick={toggleFavorite}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${isFavorite ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'bg-white/5 text-zinc-400 hover:bg-white/10 border border-white/10'}`}
            >
              <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
              {isFavorite ? 'បានចូលចិត្ត' : 'ចូលចិត្ត'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-6">
              <div className="relative aspect-[16/10] bg-black rounded-[40px] overflow-hidden shadow-2xl group">
                <img src={images[activeImage]} className="w-full h-full object-contain" alt="" />
                {images.length > 1 && (
                  <>
                    <button onClick={() => setActiveImage(prev => prev === 0 ? images.length - 1 : prev - 1)} className="absolute left-6 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"><ChevronLeft size={24} /></button>
                    <button onClick={() => setActiveImage(prev => prev === images.length - 1 ? 0 : prev + 1)} className="absolute right-6 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-md text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"><ChevronRight size={24} /></button>
                  </>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                  {images.map((img: string, i: number) => (
                    <button key={i} onClick={() => setActiveImage(i)} className={`relative min-w-[120px] h-20 rounded-2xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-indigo-600 scale-105 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}><img src={img} className="w-full h-full object-cover" alt="" /></button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-8">
              <div className="bg-white/5 backdrop-blur-xl rounded-[40px] p-10 border border-white/10 shadow-sm">
                <div className="flex items-center gap-2 text-indigo-600 text-xs font-black uppercase tracking-[0.2em] mb-4"><Calendar size={14} /> {new Date(memory.date).toLocaleDateString('km-KH', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
                <h1 className="text-4xl font-black text-white mb-6 tracking-tighter leading-tight">{memory.title}</h1>
                <div className="flex items-center gap-2 text-zinc-500 font-medium mb-8"><MapPin size={18} className="text-indigo-500" /> {memory.location || 'គ្រប់ទីកន្លែង'}</div>
                <p className="text-zinc-400 leading-relaxed mb-10">{memory.description}</p>
                {memory.memory_participants?.length > 0 && (
                  <div className="space-y-6 pt-8 border-t border-white/10">
                    <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2"><Users size={14} /> មិត្តភក្តិដែលបានចូលរួម</h4>
                    <div className="space-y-4">
                      {memory.memory_participants.map((p: any) => (
                        <Link key={p.friends.id} href={`/directory/${p.friends.id}`} className="flex items-center gap-4 group">
                          <img src={p.friends.avatar_url || `https://i.pravatar.cc/100?u=${p.friends.id}`} className="w-12 h-12 rounded-full object-cover border-2 border-white/10 group-hover:border-indigo-500 transition-colors" alt="" />
                          <div><p className="font-bold text-white group-hover:text-indigo-600 transition-colors">{p.friends.name}</p><p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">មើលព័ត៌មាន</p></div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
