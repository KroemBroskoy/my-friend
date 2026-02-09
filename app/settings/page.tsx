'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../components/layout/Navbar';
import { 
  User, 
  Mail, 
  Camera, 
  Save, 
  Loader2, 
  Upload,
  Shield,
  Bell,
  LogOut,
  Sparkles,
  Lock,
  KeyRound
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function UserSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const supabase = createClient();
  const router = useRouter();

  const [profile, setProfile] = useState({
    id: '',
    full_name: '',
    email: '',
    bio: '',
    avatar_url: ''
  });

  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }

        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (data) {
          setProfile({
            id: user.id,
            full_name: data.full_name || '',
            email: user.email || '',
            bio: data.bio || '',
            avatar_url: data.avatar_url || ''
          });
          setAvatarPreview(data.avatar_url);
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      let finalAvatarUrl = profile.avatar_url;

      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${profile.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatarFile);

        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
        finalAvatarUrl = data.publicUrl;
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profile.full_name,
          bio: profile.bio,
          avatar_url: finalAvatarUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id);

      if (error) throw error;
      alert('ព័ត៌មានផ្ទាល់ខ្លួនត្រូវបានធ្វើបច្ចុប្បន្នភាព!');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return alert('ពាក្យសម្ងាត់មិនត្រូវគ្នាទេ!');
    }
    if (passwordData.newPassword.length < 6) {
      return alert('ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៦ ខ្ទង់!');
    }

    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) throw error;
      alert('ពាក្យសម្ងាត់ត្រូវបានផ្លាស់ប្តូរដោយជោគជ័យ!');
      setPasswordData({ newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white bg-[#030712]">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-12">
            <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-white mb-2 leading-tight">ការកំណត់គណនី</h1>
            <p className="text-zinc-500 font-medium text-lg">គ្រប់គ្រងព័ត៌មានផ្ទាល់ខ្លួន និងសុវត្ថិភាពរបស់អ្នក។</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Sidebar */}
            <div className="lg:col-span-4 space-y-8">
              <div className="bg-white/5 backdrop-blur-xl rounded-[48px] p-10 border border-white/10 shadow-2xl text-center relative overflow-hidden group">
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors duration-700"></div>
                
                <div className="relative z-10 inline-block mb-8">
                  <div className="w-40 h-40 rounded-[40px] overflow-hidden border-4 border-white/10 shadow-2xl relative group/avatar">
                    <img src={avatarPreview || `https://i.pravatar.cc/400?u=${profile.id}`} className="w-full h-full object-cover transition-transform duration-700 group-hover/avatar:scale-110" alt="" />
                    <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer">
                      <Upload size={32} className="text-white" />
                      <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                    </label>
                  </div>
                  <div className="absolute -bottom-2 -right-2 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl border border-white/20">
                    <Camera size={20} />
                  </div>
                </div>
                
                <div className="relative z-10">
                  <h3 className="text-2xl font-black text-white tracking-tight mb-1">{profile.full_name || 'អ្នកប្រើប្រាស់'}</h3>
                  <p className="text-zinc-500 text-sm font-medium mb-8">{profile.email}</p>
                  
                  <button onClick={handleLogout} className="w-full py-4 bg-white/5 text-rose-500 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-rose-500 hover:text-white transition-all border border-rose-500/20">
                    <LogOut size={18} /> ចាកចេញពីគណនី
                  </button>
                </div>
              </div>

              <div className="relative group rounded-[48px] overflow-hidden shadow-2xl">
                {/* Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-transparent to-purple-600/10 pointer-events-none"></div>
                
                {/* Glass Layer */}
                <div className="absolute inset-0 bg-white/5 backdrop-blur-xl border border-white/10 group-hover:border-indigo-500/20 transition-colors duration-500 rounded-[48px] pointer-events-none"></div>
                
                <div className="relative z-10 p-10">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                      <Shield size={20} />
                    </div>
                    <h4 className="font-black uppercase tracking-widest text-xs text-white">គន្លឹះឯកជនភាព</h4>
                  </div>
                  <p className="text-zinc-300 text-sm leading-relaxed font-medium">
                    ព័ត៌មាន និងរូបភាពរបស់អ្នកនឹងត្រូវបានបង្ហាញដល់មិត្តភក្តិដទៃទៀតនៅក្នុងគេហទំព័រនេះ សូមរក្សាវាឱ្យមានសុវត្តិភាព!
                  </p>
                </div>
              </div>
            </div>

            {/* Forms */}
            <div className="lg:col-span-8 space-y-12">
              {/* Profile Form */}
              <div className="bg-white/5 backdrop-blur-xl rounded-[48px] p-10 lg:p-16 border border-white/10 shadow-2xl space-y-10">
                <div className="flex items-center gap-3 mb-4">
                  <User className="text-indigo-500" size={24} />
                  <h3 className="text-2xl font-black text-white tracking-tighter">ព័ត៌មានផ្ទាល់ខ្លួន</h3>
                </div>
                
                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 px-1">ឈ្មោះពេញ</label>
                    <div className="relative group/input">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white text-lg font-bold" value={profile.full_name} onChange={e => setProfile({...profile, full_name: e.target.value})} />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 px-1">ជីវប្រវត្តិសង្ខេប (Bio)</label>
                    <textarea rows={4} className="w-full bg-white/5 border border-white/10 rounded-[32px] py-5 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-white text-lg font-medium leading-relaxed" placeholder="រៀបរាប់បន្តិចបន្តួចអំពីខ្លួនអ្នក..." value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} />
                  </div>
                </div>

                <div className="pt-10 border-t border-white/5">
                  <button disabled={saving} onClick={handleSaveProfile} className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 group/btn">
                    {saving ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> រក្សាទុកការផ្លាស់ប្តូរ</>}
                  </button>
                </div>
              </div>

              {/* Password Form */}
              <div className="bg-white/5 backdrop-blur-xl rounded-[48px] p-10 lg:p-16 border border-white/10 shadow-2xl space-y-10">
                <div className="flex items-center gap-3 mb-4">
                  <Lock className="text-rose-500" size={24} />
                  <h3 className="text-2xl font-black text-white tracking-tighter">សុវត្ថិភាពគណនី</h3>
                </div>

                <form onSubmit={handleUpdatePassword} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 px-1">ពាក្យសម្ងាត់ថ្មី</label>
                      <div className="relative group/input">
                        <KeyRound className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-rose-500 transition-colors" size={20} />
                        <input required type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:ring-2 focus:ring-rose-500 outline-none transition-all text-white text-lg font-bold" value={passwordData.newPassword} onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})} />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 px-1">បញ្ជាក់ពាក្យសម្ងាត់</label>
                      <div className="relative group/input">
                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-rose-500 transition-colors" size={20} />
                        <input required type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:ring-2 focus:ring-rose-500 outline-none transition-all text-white text-lg font-bold" value={passwordData.confirmPassword} onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})} />
                      </div>
                    </div>
                  </div>

                  <div className="pt-10 border-t border-white/5">
                    <button disabled={updatingPassword} type="submit" className="w-full bg-rose-600 text-white py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-rose-700 transition-all shadow-xl shadow-rose-600/20 disabled:opacity-50 group/btn">
                      {updatingPassword ? <Loader2 className="animate-spin" size={28} /> : <><Shield size={28} /> ផ្លាស់ប្តូរពាក្យសម្ងាត់</>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
