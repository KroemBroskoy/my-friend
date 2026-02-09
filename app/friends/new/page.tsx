'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../../components/layout/Navbar';
import { 
  ArrowLeft, 
  Upload, 
  User, 
  MapPin, 
  Calendar, 
  Heart, 
  Save, 
  Loader2,
  X,
  Camera,
  Layers,
  BookOpen
} from 'lucide-react';

export default function PublicNewFriendPage() {
  const router = useRouter();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(false);
  const [dbGroups, setDbGroups] = useState<{ name: string }[]>([]);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    birthday: '',
    location: '',
    closeness_level: 3,
    circle: '',
    is_featured: false
  });

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data } = await supabase.from('groups').select('name').order('name');
      if (data) setDbGroups(data as { name: string }[]);
    }
    fetchData();
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const uploadImage = async (file: File, bucket: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from(bucket).upload(fileName, file);
    if (uploadError) throw uploadError;
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let avatar_url = '';
      let cover_url = '';

      if (avatarFile) avatar_url = await uploadImage(avatarFile, 'avatars');
      if (coverFile) cover_url = await uploadImage(coverFile, 'covers');

      const { error } = await supabase.from('friends').insert([
        {
          ...formData,
          avatar_url,
          cover_url,
          updated_at: new Date().toISOString()
        }
      ]);

      if (error) throw error;

      router.push('/directory');
      router.refresh();
    } catch (err: any) {
      alert('កំហុសក្នុងការបន្ថែមមិត្តភក្តិ៖ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const defaultGroups = ['ទាំងអស់', 'សាកលវិទ្យាល័យ', 'វិទ្យាល័យ', 'ការងារ', 'អ្នកលេងហ្គេម'];
  const allGroups = Array.from(new Set([...defaultGroups, ...dbGroups.map(g => g.name)]));

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-center gap-6 mb-12">
            <button onClick={() => router.back()} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/10 text-zinc-400 hover:text-white">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-4xl font-black tracking-tighter text-white">បន្ថែមមិត្តភក្តិថ្មី</h1>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-3">
                <label className="block text-sm font-black uppercase tracking-widest text-zinc-400 mb-4 px-1">រូបភាពគម្រប (Cover Photo)</label>
                <div className="relative h-72 w-full bg-white/5 rounded-[40px] overflow-hidden border-2 border-dashed border-white/10 group transition-all hover:border-indigo-500/50">
                  {coverPreview ? (
                    <>
                      <img src={coverPreview} className="w-full h-full object-cover" alt="" />
                      <button type="button" onClick={() => { setCoverFile(null); setCoverPreview(null); }} className="absolute top-6 right-6 p-3 bg-black/60 backdrop-blur-md text-white rounded-2xl hover:bg-rose-600 transition-all">
                        <X size={20} />
                      </button>
                    </>
                  ) : (
                    <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                      <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-zinc-500 mb-4 group-hover:scale-110 transition-transform">
                        <Camera size={32} />
                      </div>
                      <span className="text-sm font-black uppercase tracking-widest text-zinc-500">បញ្ចូលរូបភាពគម្រប</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleCoverChange} />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <label className="block text-sm font-black uppercase tracking-widest text-zinc-400 mb-4 w-full text-center">រូបភាពតំណាង (Avatar)</label>
                <div className="relative w-48 h-48 bg-white/5 rounded-[40px] overflow-hidden border-4 border-white/10 shadow-2xl group">
                  {avatarPreview ? (
                    <>
                      <img src={avatarPreview} className="w-full h-full object-cover" alt="" />
                      <label className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer">
                        <Upload size={32} className="text-white" />
                        <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                      </label>
                    </>
                  ) : (
                    <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                      <User size={48} className="text-zinc-600" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 mt-2">បញ្ចូលរូបភាព</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                    </label>
                  )}
                </div>
              </div>

              <div className="lg:col-span-2 space-y-8">
                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1">ឈ្មោះពេញ</label>
                  <input required type="text" placeholder="ឧទាហរណ៍៖ ថុង ចាន់ធី" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-lg font-bold text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1 flex items-center gap-2">
                    <Layers size={16} className="text-indigo-500" /> ក្រុម / រង្វង់មិត្តភាព
                  </label>
                  <select 
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-lg font-black tracking-tighter text-white outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 transition-all hover:bg-white/10"
                    value={formData.circle}
                    onChange={(e) => setFormData({...formData, circle: e.target.value})}
                  >
                    <option value="" className="bg-zinc-900">ជ្រើសរើសក្រុម</option>
                    {allGroups.map((g: string) => (
                      <option key={g} value={g} className="bg-zinc-900">{g}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Bio Section */}
            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1 flex items-center gap-2">
                <BookOpen size={16} className="text-indigo-500" /> រឿងរ៉ាវ (Bio)
              </label>
              <textarea 
                rows={5}
                placeholder="រៀបរាប់បន្តិចបន្តួចអំពីមិត្តភក្តិម្នាក់នេះ..."
                className="w-full bg-white/5 border border-white/10 rounded-[32px] py-6 px-8 text-lg font-medium text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none leading-relaxed"
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-white/5">
              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1 flex items-center gap-2"><MapPin size={18} className="text-indigo-500" /> ទីតាំង</label>
                  <input type="text" placeholder="ឧទាហរណ៍៖ ភ្នំពេញ" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 transition-all text-white outline-none" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1 flex items-center gap-2"><Calendar size={18} className="text-indigo-500" /> ថ្ងៃខួបកំណើត</label>
                  <input type="date" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 transition-all text-white outline-none" value={formData.birthday} onChange={(e) => setFormData({...formData, birthday: e.target.value})} />
                </div>
              </div>

              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1 flex items-center gap-2"><Heart size={18} className="text-rose-500" /> កម្រិតភាពជិតស្និទ្ធ (១-៥)</label>
                  <input type="range" min="1" max="5" step="1" className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-indigo-600" value={formData.closeness_level} onChange={(e) => setFormData({...formData, closeness_level: parseInt(e.target.value)})} />
                  <div className="flex justify-between text-sm font-black text-zinc-400 uppercase tracking-widest px-1">
                    <span>ធម្មតា</span>
                    <span>ជិតស្និទ្ធបំផុត</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-10">
              <button disabled={loading} type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
                {loading ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> រក្សាទុកមិត្តភក្តិ</>}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
