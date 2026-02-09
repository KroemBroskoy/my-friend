'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../../components/layout/Navbar';
import { 
  Loader2, 
  ArrowLeft, 
  Laugh, 
  Calendar, 
  Clock, 
  Users, 
  MessageCircle, 
  Send, 
  Share2,
  User as UserIcon,
  Sparkles,
  Maximize2
} from 'lucide-react';
import Link from 'next/link';

export default function JokeDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [joke, setJoke] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  
  const supabase = createClient();

  useEffect(() => {
    async function fetchJokeData() {
      if (!id || id === '[id]') return;
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        setUser(authUser);

        const { data: jokeData, error } = await supabase
          .from('jokes')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setJoke(jokeData);

        const { data: participantsData } = await supabase
          .from('joke_participants')
          .select(`
            friend_id,
            friends (id, name, avatar_url)
          `)
          .eq('joke_id', id);
        
        setParticipants(participantsData?.map((p: { friends: unknown }) => p.friends) || []);
        fetchComments();

      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchJokeData();
  }, [id]);

  async function fetchComments() {
    const { data } = await supabase
      .from('joke_comments')
      .select(`
        *,
        profiles (full_name, avatar_url)
      `)
      .eq('joke_id', id)
      .order('created_at', { ascending: true });
    
    setComments(data || []);
  }

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('សូមចូលប្រើដើម្បីបញ្ចេញមតិ!');
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('joke_comments')
        .insert([{
          joke_id: id,
          user_id: user.id,
          content: newComment
        }]);

      if (error) throw error;
      setNewComment('');
      fetchComments();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: joke.title,
        text: joke.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('តំណភ្ជាប់ត្រូវបានចម្លង!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030712]">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  if (!joke) return null;

  const gallery = joke.gallery_images || [joke.image_url];

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white bg-[#030712] relative overflow-hidden">
      <Navbar />
      
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/10 rounded-full blur-[120px] animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-purple-600/10 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
        <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-pink-600/5 rounded-full blur-[100px] animate-blob animation-delay-4000"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>
      
      <main className="relative z-10 pt-32 pb-20">
        <div className="container mx-auto px-4">
          
          <div className="flex items-center justify-between mb-12">
            <button 
              onClick={() => router.back()}
              className="flex items-center gap-2 text-zinc-500 hover:text-white font-bold transition-colors group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              ត្រឡប់ក្រោយ
            </button>
            <div className="flex gap-4">
              <button 
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="hidden lg:flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-2xl font-bold transition-all border border-white/10 backdrop-blur-md"
              >
                <Maximize2 size={18} /> {isFullScreen ? 'បិទពេញអេក្រង់' : 'ពេញអេក្រង់'}
              </button>
              <button 
                onClick={handleShare}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-2xl font-bold transition-all border border-white/10 backdrop-blur-md"
              >
                <Share2 size={18} /> ចែករំលែក
              </button>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${isFullScreen ? 'lg:grid-cols-1' : 'lg:grid-cols-12'} gap-12 items-start transition-all duration-700`}>
            
            {/* Left/Main: Image & Gallery with Blurred Background Fill */}
            <div className={`${isFullScreen ? 'max-w-5xl mx-auto w-full' : 'lg:col-span-7'} space-y-8 animate-in fade-in zoom-in duration-1000`}>
              <div className="relative rounded-[40px] overflow-hidden border border-white/10 shadow-2xl group bg-white/5 backdrop-blur-sm p-2">
                <div className={`relative rounded-[36px] overflow-hidden ${isFullScreen ? 'h-[80vh]' : 'h-[500px] lg:h-[600px]'} transition-all duration-700`}>
                  
                  {/* Background Layer: Blurred Fill */}
                  <img 
                    src={joke.image_url} 
                    className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-40 scale-110 pointer-events-none" 
                    alt="" 
                  />
                  
                  {/* Foreground Layer: Main Image */}
                  <img 
                    src={joke.image_url} 
                    className="relative z-10 w-full h-full object-contain mx-auto" 
                    alt={joke.title} 
                  />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none z-20"></div>
                </div>
              </div>

              {gallery.length > 1 && (
                <div className={`grid ${isFullScreen ? 'grid-cols-4 lg:grid-cols-6' : 'grid-cols-3'} gap-4`}>
                  {gallery.slice(1).map((img: string, i: number) => (
                    <div key={i} className="relative rounded-2xl overflow-hidden border border-white/10 shadow-xl aspect-square hover:scale-105 transition-transform cursor-pointer bg-white/5 backdrop-blur-sm p-1 group">
                      {/* Blurred Fill for Gallery Thumbnails */}
                      <img src={img} className="absolute inset-0 w-full h-full object-cover blur-xl opacity-40 scale-110" alt="" />
                      <img src={img} className="relative z-10 w-full h-full object-contain rounded-xl" alt="" />
                    </div>
                  ))}
                </div>
              )}

              {/* Comments Section */}
              <div className={`bg-white/5 backdrop-blur-xl rounded-[40px] ${isFullScreen ? 'p-12' : 'p-8'} border border-white/10 shadow-sm mt-12`}>
                <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                  <MessageCircle className="text-indigo-500" size={20} /> បញ្ចេញមតិ
                </h3>

                <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 shrink-0">
                        <img src={comment.profiles?.avatar_url || `https://i.pravatar.cc/100?u=${comment.user_id}`} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div className="flex-1 bg-white/5 rounded-2xl p-4 border border-white/5">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-black text-white text-xs">{comment.profiles?.full_name || 'អ្នកប្រើប្រាស់'}</p>
                          <p className="text-[8px] text-zinc-500 font-bold uppercase">{new Date(comment.created_at).toLocaleDateString('km-KH')}</p>
                        </div>
                        <p className="text-zinc-300 text-sm leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handlePostComment} className="relative">
                  <textarea 
                    rows={2}
                    placeholder="សរសេរមតិ..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none pr-16"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <button 
                    disabled={submitting}
                    type="submit"
                    className="absolute right-3 bottom-3 w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-all shadow-lg disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                  </button>
                </form>
              </div>
            </div>

            {/* Right: Details & Tags */}
            <div className={`${isFullScreen ? 'max-w-5xl mx-auto w-full' : 'lg:col-span-5'} space-y-8 animate-in fade-in slide-in-from-right-8 duration-1000`}>
              <div className="bg-white/5 backdrop-blur-xl rounded-[40px] p-10 border border-white/10 shadow-sm">
                <h1 className={`${isFullScreen ? 'text-5xl' : 'text-3xl'} font-black text-white tracking-tighter mb-6 leading-tight transition-all`}>
                  {joke.title}
                </h1>
                <p className="text-zinc-400 text-base leading-relaxed font-medium mb-10">
                  {joke.description || "មិនមានការពិពណ៌នាសម្រាប់រូបភាពនេះទេ។"}
                </p>

                {participants.length > 0 && (
                  <div className="mb-10 pt-8 border-t border-white/10">
                    <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                      <span className="text-indigo-500"><Users size={16} /></span> មិត្តភក្តិក្នុងរូបភាព
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {participants.map((friend) => (
                        <Link 
                          key={friend.id} 
                          href={`/directory/${friend.id}`}
                          className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full hover:bg-indigo-600 transition-all group"
                        >
                          <img src={friend.avatar_url} className="w-6 h-6 rounded-full object-cover" alt="" />
                          <span className="text-xs font-bold text-zinc-300 group-hover:text-white">{friend.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-8 border-t border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-zinc-500">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">បានបង្ហោះនៅ</p>
                      <p className="text-white font-bold">{new Date(joke.created_at).toLocaleDateString('km-KH', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-600 rounded-[40px] p-10 text-white shadow-2xl shadow-indigo-600/20 relative overflow-hidden group">
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors"></div>
                <h3 className="text-xl font-black mb-4 tracking-tighter relative z-10">ចែករំលែកភាពរីករាយ!</h3>
                <p className="text-indigo-100 text-sm leading-relaxed relative z-10 font-medium">
                  គ្រាដ៏កំប្លែងទាំងនេះគឺជាអ្វីដែលធ្វើឱ្យមិត្តភាពរបស់យើងកាន់តែរឹងមាំ និងស្ថិតស្ថេរជារៀងរហូត !   ❤️
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
