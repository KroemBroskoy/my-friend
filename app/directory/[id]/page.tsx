'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../../components/layout/Navbar';
import { 
  Loader2, 
  MapPin, 
  Calendar, 
  Heart, 
  ArrowLeft, 
  Instagram, 
  Facebook, 
  Send, 
  Clock, 
  Image as ImageIcon,
  ExternalLink,
  Sparkles,
  Users,
  Edit2,
  Check,
  X,
  Plus
} from 'lucide-react';
import Link from 'next/link';

export default function FriendProfilePage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const [friend, setFriend] = useState<any>(null);
  const [memories, setMemories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Edit State
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [editedBio, setEditedBio] = useState('');
  const [savingBio, setSavingBio] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function fetchFriendData() {
      if (!id || id === '[id]') return;
      
      try {
        setLoading(true);
        
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
          setIsAdmin(profile?.role === 'admin');
        }

        const { data: friendData, error: friendError } = await supabase
          .from('friends')
          .select('*')
          .eq('id', id)
          .single();

        if (friendError) throw friendError;
        setFriend(friendData);
        setEditedBio(friendData.bio || '');

        const { data: participantsData } = await supabase
          .from('memory_participants')
          .select('memory_id')
          .eq('friend_id', id);

        if (participantsData && participantsData.length > 0) {
          const memoryIds = participantsData.map((p: any) => p.memory_id);
          const { data: memoriesData } = await supabase
            .from('memories')
            .select('*')
            .in('id', memoryIds)
            .order('date', { ascending: false });

          setMemories(memoriesData || []);
        }
      } catch (err) {
        console.error('Error fetching friend profile:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFriendData();
  }, [id]);

  const handleSaveBio = async () => {
    setSavingBio(true);
    try {
      const { error } = await supabase
        .from('friends')
        .update({ bio: editedBio })
        .eq('id', id);

      if (error) throw error;
      setFriend({ ...friend, bio: editedBio });
      setIsEditingBio(false);
    } catch (err: any) {
      alert('កំហុសក្នុងការរក្សាទុក៖ ' + err.message);
    } finally {
      setSavingBio(false);
    }
  };

  if (loading || id === '[id]') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030712]">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  if (!friend) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white p-4 bg-[#030712]">
        <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6">
          <Users className="text-zinc-500" size={32} />
        </div>
        <h1 className="text-2xl font-black mb-2 tracking-tight">រកមិនឃើញប្រវត្តិរូបមិត្តភក្តិទេ</h1>
        <Link href="/directory" className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-all">
          ត្រឡប់ទៅកាន់បញ្ជី
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main className="pb-20">
        {/* Balanced Cover Section */}
        <div className="relative h-[400px] lg:h-[450px] w-full overflow-hidden">
          <img 
            src={friend.cover_url || 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1600&q=80'} 
            className="w-full h-full object-cover"
            alt="Cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/40 to-transparent"></div>
          
          <div className="absolute bottom-0 left-0 w-full p-8 lg:p-12">
            <div className="container mx-auto flex flex-col md:flex-row items-center gap-8">
              
              {/* Balanced Avatar */}
              <div className="relative animate-in fade-in zoom-in duration-1000 shrink-0">
                <div className="relative w-32 h-32 lg:w-40 lg:h-40 rounded-[32px] overflow-hidden group shadow-2xl flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-glow-sweep opacity-100"></div>
                  <div className="relative w-[calc(100%-6px)] h-[calc(100%-8px)] rounded-[28px] overflow-hidden bg-[#030712] z-10">
                    <img 
                      src={friend.avatar_url || `https://i.pravatar.cc/400?u=${friend.id}`} 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                      alt={friend.name}
                    />
                  </div>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-indigo-600 text-white p-2.5 rounded-xl shadow-2xl animate-bounce z-20 border border-white/20">
                  <Sparkles size={18} fill="currentColor" />
                </div>
              </div>
              
              {/* Balanced Typography */}
              <div className="flex-1 text-white">
                <div className="flex flex-col justify-center h-full space-y-4">
                  <h1 className="text-4xl lg:text-5xl font-black tracking-tight drop-shadow-2xl animate-reveal-scale leading-relaxed py-2">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-white animate-text-gradient inline-block pb-1">
                      {friend.name}
                    </span>
                  </h1>
                  
                  <div className="flex flex-wrap items-center gap-3 text-white/60 font-black uppercase tracking-widest text-[10px] lg:text-xs animate-in fade-in slide-in-from-left-8 duration-1000 delay-500">
                    <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10 backdrop-blur-md hover:bg-white/10 transition-all">
                      <MapPin size={14} className="text-indigo-400" /> 
                      <span>នៅ{friend.location || 'ផែនដី'}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10 backdrop-blur-md hover:bg-white/10 transition-all">
                      <Calendar size={14} className="text-indigo-400" /> 
                      <span>{new Date(friend.birthday).toLocaleDateString('km-KH', { day: 'numeric', month: 'long' })}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-indigo-600/20 text-indigo-400 px-4 py-2 rounded-xl border border-indigo-500/20 backdrop-blur-md hover:bg-indigo-600/30 transition-all">
                      <Users size={14} /> 
                      <span>{friend.circle || 'ទាំងអស់'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Actions */}
              <div className="flex gap-4 animate-in fade-in slide-in-from-right-8 duration-700 self-center">
                {friend.social_links?.instagram && (
                  <a href={friend.social_links.instagram} target="_blank" className="relative group/social w-14 h-14 flex items-center justify-center transition-all hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 rounded-2xl opacity-40 group-hover/social:opacity-100 transition-opacity animate-glow-sweep"></div>
                    <div className="relative w-[calc(100%-4px)] h-[calc(100%-4px)] bg-[#030712]/80 backdrop-blur-xl rounded-[14px] flex items-center justify-center text-white border border-white/10">
                      <Instagram size={22} />
                    </div>
                  </a>
                )}
                {friend.social_links?.facebook && (
                  <a href={friend.social_links.facebook} target="_blank" className="relative group/social w-14 h-14 flex items-center justify-center transition-all hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-2xl opacity-40 group-hover/social:opacity-100 transition-opacity animate-glow-sweep"></div>
                    <div className="relative w-[calc(100%-4px)] h-[calc(100%-4px)] bg-[#030712]/80 backdrop-blur-xl rounded-[14px] flex items-center justify-center text-white border border-white/10">
                      <Facebook size={22} />
                    </div>
                  </a>
                )}
                {friend.social_links?.telegram && (
                  <a href={friend.social_links.telegram} target="_blank" className="relative group/social w-14 h-14 flex items-center justify-center transition-all hover:-translate-y-1">
                    <div className="absolute inset-0 bg-gradient-to-tr from-sky-500 to-sky-300 rounded-2xl opacity-40 group-hover/social:opacity-100 transition-opacity animate-glow-sweep"></div>
                    <div className="relative w-[calc(100%-4px)] h-[calc(100%-4px)] bg-[#030712]/80 backdrop-blur-xl rounded-[14px] flex items-center justify-center text-white border border-white/10">
                      <Send size={22} />
                    </div>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 mt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            
            <div className="lg:col-span-4 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="bg-white/5 backdrop-blur-xl rounded-[40px] p-10 border border-white/10 shadow-sm relative group/bio">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">រឿងរ៉ាវ</h3>
                  {isAdmin && !isEditingBio && (
                    <button onClick={() => setIsEditingBio(true)} className="p-2 bg-white/5 rounded-xl text-zinc-500 hover:text-indigo-400 hover:bg-white/10 transition-all opacity-0 group-hover/bio:opacity-100">
                      <Edit2 size={16} />
                    </button>
                  )}
                </div>

                {isEditingBio ? (
                  <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                    <textarea 
                      autoFocus
                      className="w-full bg-white/5 border border-indigo-500/30 rounded-2xl p-6 text-white text-lg font-medium leading-relaxed outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[200px] resize-none"
                      value={editedBio}
                      onChange={(e) => setEditedBio(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <button 
                        disabled={savingBio}
                        onClick={handleSaveBio}
                        className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50"
                      >
                        {savingBio ? <Loader2 className="animate-spin" size={18} /> : <><Check size={18} /> រក្សាទុក</>}
                      </button>
                      <button 
                        onClick={() => { setIsEditingBio(false); setEditedBio(friend.bio || ''); }}
                        className="px-6 bg-white/5 text-zinc-400 py-3 rounded-xl font-black text-sm hover:bg-white/10 transition-all"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-zinc-300 leading-relaxed text-xl font-medium">
                    {friend.bio || "មិត្តរួមថ្នាក់!"}
                  </p>
                )}
                
                <div className="grid grid-cols-2 gap-6 mt-10 pt-10 border-t border-white/10">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-3">ភាពជិតស្និទ្ធ</p>
                    <div className="flex items-center gap-1.5">
                      {[...Array(5)].map((_, i) => (
                        <Heart key={i} size={16} className={i < friend.closeness_level ? 'text-rose-500 fill-rose-500' : 'text-zinc-800'} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-3">ការចងចាំ</p>
                    <p className="text-3xl font-black text-white tracking-tighter">{memories.length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-600 rounded-[40px] p-10 text-white shadow-2xl shadow-indigo-600/20 relative overflow-hidden group">
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors"></div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-200 mb-8 relative z-10">ស្ថិតិនៃការតភ្ជាប់</h3>
                <div className="space-y-8 relative z-10">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                      <Clock size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-0.5">រាប់អានគ្នាតាំងពី</p>
                      <p className="text-xl font-black tracking-tighter">{new Date(friend.created_at).getFullYear()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                      <ImageIcon size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-0.5">គ្រាចុងក្រោយ</p>
                      <p className="text-xl font-black tracking-tighter">{memories.length > 0 ? new Date(memories[0].date).toLocaleDateString('km-KH', { month: 'short', year: 'numeric' }) : 'មិនមាន'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black tracking-tighter text-white">ប្រវត្តិនៃការចងចាំ</h2>
                <div className="h-px flex-1 bg-white/10 mx-8 hidden md:block"></div>
                {isAdmin && (
                  <Link 
                    href={`/admin/memories/new?friend_id=${id}`}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
                  >
                    <Plus size={16} /> បន្ថែមការចងចាំ
                  </Link>
                )}
              </div>

              {memories.length > 0 ? (
                <div className="space-y-12 relative before:absolute before:left-8 before:top-0 before:bottom-0 before:w-px before:bg-white/10">
                  {memories.map((memory, i) => (
                    <div key={memory.id} className="relative pl-20 group">
                      <div className="absolute left-0 top-0 w-16 h-16 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 flex items-center justify-center z-10 group-hover:border-indigo-600 transition-colors shadow-xl">
                        <span className="text-[10px] font-black text-zinc-400 group-hover:text-indigo-600 uppercase tracking-widest">
                          {new Date(memory.date).getFullYear()}
                        </span>
                      </div>
                      <Link href={`/memories/${memory.id}`} className="block bg-white/5 backdrop-blur-xl rounded-[40px] overflow-hidden border border-white/10 shadow-sm hover:shadow-2xl transition-all duration-500">
                        <div className="flex flex-col md:flex-row">
                          <div className="md:w-2/5 h-56 md:h-auto overflow-hidden">
                            <img src={memory.main_image_url} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                          </div>
                          <div className="p-10 flex-1">
                            <div className="flex items-center gap-3 text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                              <Calendar size={14} />
                              {new Date(memory.date).toLocaleDateString('km-KH', { month: 'long', day: 'numeric' })}
                            </div>
                            <h4 className="text-2xl font-black text-white mb-4 group-hover:text-indigo-400 transition-colors tracking-tighter leading-tight">{memory.title}</h4>
                            <p className="text-zinc-400 text-base line-clamp-2 mb-8 leading-relaxed">{memory.description}</p>
                            <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-black uppercase tracking-widest">
                              <MapPin size={14} className="text-indigo-500" /> {memory.location || 'គ្រប់ទីកន្លែង'}
                            </div>
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white/5 backdrop-blur-xl rounded-[60px] p-24 text-center border border-dashed border-white/10">
                  <div className="w-24 h-24 bg-white/5 rounded-[32px] flex items-center justify-center mx-auto mb-8">
                    <ImageIcon className="text-zinc-700" size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-white mb-4 tracking-tighter">មិនទាន់មានការចងចាំរួមគ្នាទេ</h3>
                  <p className="text-zinc-500 max-w-sm mx-auto text-lg font-medium mb-10">ចាប់ផ្តើមបង្កើតការចងចាំដំបូងរបស់អ្នកជាមួយ {friend.name.split(' ')[0]} ដើម្បីបង្ហាញនៅទីនេះ!</p>
                  {isAdmin && (
                    <Link 
                      href={`/admin/memories/new?friend_id=${id}`}
                      className="inline-flex items-center gap-3 bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20"
                    >
                      <Plus size={16} /> ចាប់ផ្តើមបង្កើតការចងចាំ
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
