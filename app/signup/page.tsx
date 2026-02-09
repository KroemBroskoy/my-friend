'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { 
  Users, 
  Mail, 
  Lock, 
  Loader2, 
  ArrowRight, 
  Heart, 
  Image as ImageIcon, 
  Globe,
  CheckCircle2,
  Sparkles,
  UserPlus,
  User,
  Camera,
  Upload,
  MapPin
} from 'lucide-react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

type ActivityItem = { icon: LucideIcon; text: string; time: string; color: string };

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  
  const [stats, setStats] = useState({ friends: 0, memories: 0, locations: 0 });
  const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);
    fetchRealData();
  }, []);

  async function fetchRealData() {
    try {
      const { count: friendsCount } = await supabase.from('friends').select('*', { count: 'exact', head: true });
      const { count: memoriesCount } = await supabase.from('memories').select('*', { count: 'exact', head: true });
      const { data: locations } = await supabase.from('friends').select('location');
      const uniqueLocations = new Set(locations?.map((l: { location: string | null }) => l.location).filter(Boolean)).size;

      setStats({
        friends: friendsCount || 0,
        memories: memoriesCount || 0,
        locations: uniqueLocations || 0
      });

      const { data: recentFriends } = await supabase
        .from('friends')
        .select('name, created_at')
        .order('created_at', { ascending: false })
        .limit(3);

      if (recentFriends) {
        const formatted = recentFriends.map((f: { name: string; created_at: string }) => {
          const date = new Date(f.created_at);
          const now = new Date();
          const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
          let timeStr = 'ទើបតែបន្ថែម';
          if (diffInHours > 0 && diffInHours < 24) timeStr = `${diffInHours} ម៉ោងមុន`;
          else if (diffInHours >= 24) timeStr = `${Math.floor(diffInHours / 24)} ថ្ងៃមុន`;

          return {
            icon: Heart,
            text: `${f.name} បានចូលរួមក្នុងរង្វង់មិត្តភាព`,
            time: timeStr,
            color: 'text-rose-500'
          };
        });
        setRecentActivities(formatted);
      }
    } catch (err) {
      console.error('Error fetching signup data:', err);
    }
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!avatarFile) return setError('សូមបញ្ចូលរូបភាពផ្ទាល់ខ្លួន!');
    if (password.length < 6) return setError('ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៦ ខ្ទង់!');
    
    setLoading(true);
    setError(null);

    try {
      // 1. Sign up the user
      const { data, error: signupError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });

      if (signupError) {
        if (signupError.status === 422) {
          throw new Error('អ៊ីមែលនេះត្រូវបានប្រើប្រាស់រួចហើយ ឬទម្រង់មិនត្រឹមត្រូវ។');
        }
        throw signupError;
      }

      if (data.user) {
        // 2. Upload Avatar
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${data.user.id}-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile);

        if (!uploadError) {
          const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(fileName);
          const avatar_url = urlData.publicUrl;

          // 3. Update Profile
          await supabase
            .from('profiles')
            .update({ avatar_url })
            .eq('id', data.user.id);
        }

        alert('ការចុះឈ្មោះបានជោគជ័យ! សូមពិនិត្យមើលអ៊ីមែលរបស់អ្នកដើម្បីបញ្ជាក់។');
        router.push('/login');
      }
    } catch (err: any) {
      console.error('Signup Error:', err);
      if (err.message === 'Failed to fetch') {
        setError('មានបញ្ហាក្នុងការតភ្ជាប់ទៅកាន់ម៉ាស៊ីនមេ (CORS Error)។ សូមពិនិត្យមើលការកំណត់ Supabase របស់អ្នក។');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden relative font-sans p-4 lg:p-8">
      
      <div className="relative z-10 w-full max-w-6xl flex flex-col lg:flex-row items-stretch justify-center gap-12 lg:gap-20">
        
        {/* Signup Form Side */}
        <div className="w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-8 duration-700 flex flex-col">
          <div className="relative group flex-1">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[50px] blur opacity-10 group-hover:opacity-25 transition duration-1000"></div>
            
            <div className="relative h-full bg-[#050505]/60 backdrop-blur-3xl border border-white/10 p-8 lg:p-12 rounded-[48px] shadow-2xl overflow-hidden flex flex-col justify-center">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-transparent to-purple-600/10"></div>
              
              <div className="relative z-10 mb-8 text-center">
                <h1 className="text-3xl font-black tracking-tighter text-white mb-3 leading-tight">
                  ចូលរួមក្នុង <span className="text-indigo-500">រង្វង់មិត្តភាព</span>
                </h1>
                <p className="text-zinc-400 font-medium text-sm leading-relaxed">
                  បង្កើតគណនីដើម្បីចាប់ផ្តើមរក្សាទុកការចងចាំ។
                </p>
              </div>

              <form onSubmit={handleSignup} className="relative z-10 space-y-5">
                
                {/* Avatar Upload */}
                <div className="flex flex-col items-center mb-6">
                  <div className="relative w-24 h-24 bg-white/5 rounded-full overflow-hidden border-2 border-white/10 group/avatar cursor-pointer">
                    {avatarPreview ? (
                      <>
                        <img src={avatarPreview} className="w-full h-full object-cover" alt="Preview" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                          <Upload size={20} className="text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 hover:text-indigo-500 transition-colors">
                        <Camera size={28} />
                        <span className="text-[8px] font-black uppercase tracking-widest mt-1">បញ្ចូលរូបភាព</span>
                      </div>
                    )}
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleAvatarChange} />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-[0.1em] text-zinc-400 block text-left px-1">ឈ្មោះពេញ</label>
                  <div className="relative group/input">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={18} />
                    <input 
                      required
                      type="text" 
                      placeholder="ឈ្មោះរបស់អ្នក"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-white placeholder:text-zinc-600 hover:bg-white/[0.07]"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-[0.1em] text-zinc-400 block text-left px-1">អាសយដ្ឋានអ៊ីមែល</label>
                  <div className="relative group/input">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={18} />
                    <input 
                      required
                      type="email" 
                      placeholder="you@example.com"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-white placeholder:text-zinc-600 hover:bg-white/[0.07]"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-[0.1em] text-zinc-400 block text-left px-1">ពាក្យសម្ងាត់</label>
                  <div className="relative group/input">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={18} />
                    <input 
                      required
                      type="password" 
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-white placeholder:text-zinc-600 hover:bg-white/[0.07]"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs font-bold flex items-center justify-center gap-3 animate-in fade-in zoom-in duration-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></div>
                    {error}
                  </div>
                )}

                <button 
                  disabled={loading}
                  type="submit"
                  className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 group/btn"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={24} />
                  ) : (
                    <>
                      បង្កើតគណនី <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>

              <div className="relative z-10 mt-10 pt-8 border-t border-white/5 flex flex-col items-center gap-4">
                <p className="text-zinc-500 text-sm font-medium">
                  មានគណនីរួចហើយមែនទេ? <Link href="/login" className="text-indigo-500 font-bold hover:underline">ចូលប្រើ</Link>
                </p>
                <Link href="/" className="flex items-center gap-2 text-zinc-600 text-xs font-bold hover:text-indigo-400 transition-colors">
                  <ArrowRight size={14} className="rotate-180" /> ត្រឡប់ក្រោយ
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Activities Side */}
        <div className="hidden lg:flex flex-1 flex-col items-center text-center animate-in fade-in slide-in-from-right-8 duration-1000">
          <div className="w-full max-w-lg h-full flex flex-col space-y-10">
            <div className="text-left">
              <h2 className="text-4xl xl:text-6xl font-black text-white tracking-tighter leading-tight mb-6 whitespace-nowrap">
                ដំណើរ <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                  រួមគ្នារបស់យើង!
                </span>
              </h2>
              <p className="text-zinc-500 text-lg font-medium leading-relaxed">
                កន្លែងសម្រាប់អបអរសាទរចំណងមិត្តភាព និងរក្សាទុកគ្រាដ៏មានតម្លៃបំផុតរបស់យើងជារៀងរហូត!
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-6">
              {[
                { label: 'មិត្តភក្តិ', value: `${stats.friends}+`, icon: Users },
                { label: 'ការចងចាំ', value: stats.memories, icon: ImageIcon },
                { label: 'ទីតាំង', value: stats.locations, icon: MapPin },
              ].map((stat, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-500 mb-1 border border-indigo-500/20">
                      <stat.icon size={20} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{stat.label}</span>
                  </div>
                  <p className="text-4xl font-black text-white tracking-tighter">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Activity Feed */}
            <div className="relative group flex-1 rounded-[40px] overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-[#050505] to-purple-600/10"></div>
              <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl border border-white/10 group-hover:border-indigo-500/20 transition-colors duration-500 rounded-[40px]"></div>
              
              <div className="relative h-full z-10 p-8 text-left flex flex-col">
                <div className="flex items-center justify-between mb-8">
                  <h4 className="text-sm font-black uppercase tracking-widest text-zinc-500">សកម្មភាពថ្មីៗ</h4>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">បន្តផ្ទាល់</span>
                  </div>
                </div>
                
                <div className="space-y-4 flex-1">
                  {recentActivities.length > 0 ? recentActivities.map((activity, i) => {
                    const Icon = activity.icon;
                    return (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl group/item hover:bg-white/10 hover:border-white/10 transition-all duration-300">
                      <div className="flex items-center gap-5">
                        <div className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center group-hover/item:bg-white/10 transition-colors border border-white/5 shadow-xl`}>
                          <Icon size={20} className={activity.color} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-zinc-300 group-hover/item:text-white transition-colors leading-tight">{activity.text}</p>
                          <p className="text-[10px] text-zinc-500 font-medium">{activity.time}</p>
                        </div>
                      </div>
                      <CheckCircle2 size={18} className="text-zinc-800 group-hover/item:text-indigo-500 transition-colors" />
                    </div>
                    );
                  }) : (
                    <p className="text-zinc-600 text-xs font-bold text-center py-8 uppercase tracking-widest">មិនទាន់មានសកម្មភាពថ្មីៗ</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
