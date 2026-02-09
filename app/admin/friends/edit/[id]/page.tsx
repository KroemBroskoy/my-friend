'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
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
  CheckCircle2,
  Layers,
  BookOpen,
  Instagram,
  Facebook,
  Send,
  ChevronDown
} from 'lucide-react';

export default function EditFriendPage() {
  const router = useRouter();
  const { id } = useParams();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dbGroups, setDbGroups] = useState<any[]>([]);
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
    circle: 'ទាំងអស់',
    is_featured: false,
    avatar_url: '',
    cover_url: '',
    social_links: {
      instagram: '',
      facebook: '',
      telegram: ''
    }
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: friendData, error: friendError } = await supabase
          .from('friends')
          .select('*')
          .eq('id', id)
          .single();

        if (friendError) throw friendError;

        setFormData({
          ...friendData,
          social_links: friendData.social_links || { instagram: '', facebook: '', telegram: '' }
        });
        setAvatarPreview(friendData.avatar_url);
        setCoverPreview(friendData.cover_url);

        const { data: groupsData } = await supabase.from('groups').select('name').order('name');
        if (groupsData) setDbGroups(groupsData);

      } catch (err) {
        console.error('Error fetching data:', err);
        alert('កំហុសក្នុងការទាញយកទិន្នន័យ');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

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

  const handleDateChange = (type: 'day' | 'month' | 'year', value: string) => {
    const current = formData.birthday ? formData.birthday.split('-') : [];
    let y = current[0] || new Date().getFullYear().toString();
    let m = current[1] || '01';
    let d = current[2] || '01';

    if (type === 'day') d = value.padStart(2, '0');
    if (type === 'month') m = value.padStart(2, '0');
    if (type === 'year') y = value;

    setFormData({ ...formData, birthday: `${y}-${m}-${d}` });
  };

  const uploadImage = async (file: File, bucket: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${id}-${Date.now()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let avatar_url = formData.avatar_url;
      let cover_url = formData.cover_url;

      if (avatarFile) avatar_url = await uploadImage(avatarFile, 'avatars');
      if (coverFile) cover_url = await uploadImage(coverFile, 'covers');

      const { error } = await supabase
        .from('friends')
        .update({
          ...formData,
          avatar_url,
          cover_url,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      router.push('/admin/friends');
      router.refresh();
    } catch (err: any) {
      alert('កំហុសក្នុងការធ្វើបច្ចុប្បន្នភាព៖ ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const defaultGroups = ['ទាំងអស់', 'សាកលវិទ្យាល័យ', 'វិទ្យាល័យ', 'ការងារ', 'អ្នកលេងហ្គេម'];
  const allGroups = Array.from(new Set([...defaultGroups, ...dbGroups.map(g => g.name)]));

  const KH_MONTHS = [
    'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
    'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'
  ];
  const currentYear = new Date().getFullYear();
  const YEARS = Array.from({ length: 100 }, (_, i) => currentYear - i);
  const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-6">
          <button onClick={() => router.back()} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/10 text-zinc-400 hover:text-white">
            <ArrowLeft size={24} />
          </button>
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-white">កែសម្រួលមិត្តភក្តិ</h1>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        
        {/* Image Upload Section */}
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
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ឈ្មោះពេញ</label>
              <div className="relative group/input">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                <input required type="text" placeholder="ឈ្មោះពេញ" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-lg font-bold text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2">
                <Layers size={16} className="text-indigo-500" /> ក្រុម / រង្វង់មិត្តភាព
              </label>
              <div className="relative group/select">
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
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500 group-focus-within/select:text-indigo-500 transition-colors">
                  <ArrowLeft size={20} className="-rotate-90" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bio Section */}
        <div className="space-y-3">
          <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2">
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

        {/* Detailed Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-white/5">
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><MapPin size={16} className="text-indigo-400" /> ទីតាំង</label>
              <div className="relative group/input">
                <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                <input type="text" placeholder="ទីតាំង" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-lg font-bold text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
              </div>
            </div>
            
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><Calendar size={16} className="text-indigo-400" /> ថ្ងៃខួបកំណើត</label>
              <div className="grid grid-cols-3 gap-3">
                <div className="relative group/select">
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-4 text-center text-lg font-bold text-white outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 transition-all hover:bg-white/10"
                    value={formData.birthday ? parseInt(formData.birthday.split('-')[2]) : ''}
                    onChange={(e) => handleDateChange('day', e.target.value)}
                  >
                    <option value="" className="bg-zinc-900">ថ្ងៃ</option>
                    {DAYS.map(d => (
                      <option key={d} value={d} className="bg-zinc-900">{d}</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-600">
                    <ChevronDown size={16} />
                  </div>
                </div>

                <div className="relative group/select">
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-4 text-center text-lg font-bold text-white outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 transition-all hover:bg-white/10"
                    value={formData.birthday ? parseInt(formData.birthday.split('-')[1]) : ''}
                    onChange={(e) => handleDateChange('month', e.target.value)}
                  >
                    <option value="" className="bg-zinc-900">ខែ</option>
                    {KH_MONTHS.map((m, i) => (
                      <option key={m} value={i + 1} className="bg-zinc-900">{m}</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-600">
                    <ChevronDown size={16} />
                  </div>
                </div>

                <div className="relative group/select">
                  <select 
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-4 text-center text-lg font-bold text-white outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 transition-all hover:bg-white/10"
                    value={formData.birthday ? formData.birthday.split('-')[0] : ''}
                    onChange={(e) => handleDateChange('year', e.target.value)}
                  >
                    <option value="" className="bg-zinc-900">ឆ្នាំ</option>
                    {YEARS.map(y => (
                      <option key={y} value={y} className="bg-zinc-900">{y}</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-600">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><Heart size={16} className="text-rose-500" /> កម្រិតភាពជិតស្និទ្ធ (១-៥)</label>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <input type="range" min="1" max="5" step="1" className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-600" value={formData.closeness_level} onChange={(e) => setFormData({...formData, closeness_level: parseInt(e.target.value)})} />
                <div className="flex justify-between text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-4">
                  <span>ធម្មតា</span>
                  <span className="text-white font-bold text-lg">{formData.closeness_level}</span>
                  <span>ជិតស្និទ្ធបំផុត</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6 p-6 bg-indigo-500/5 rounded-[32px] border border-indigo-500/10 group/feat cursor-pointer transition-all hover:bg-indigo-500/10" onClick={() => setFormData({...formData, is_featured: !formData.is_featured})}>
              <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all shadow-xl ${formData.is_featured ? 'bg-indigo-600 border-indigo-600' : 'border-white/10 bg-white/5'}`}>
                {formData.is_featured && <CheckCircle2 size={24} className="text-white" />}
              </div>
              <div>
                <p className="text-base font-black text-white uppercase tracking-tight">បង្ហាញក្នុងបញ្ជីពិសេស</p>
                <p className="text-xs text-zinc-500 font-medium mt-1">បង្ហាញមិត្តភក្តិនេះនៅលើទំព័រដើម</p>
              </div>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="pt-10 border-t border-white/5">
          <h3 className="text-xl font-black text-white mb-6">បណ្តាញសង្គម (Link Profile)</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative group/input">
              <Instagram className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-pink-500 transition-colors" size={20} />
              <input type="url" placeholder="https://instagram.com/username" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-pink-500 transition-all" value={formData.social_links.instagram} onChange={(e) => setFormData({...formData, social_links: {...formData.social_links, instagram: e.target.value}})} />
            </div>
            <div className="relative group/input">
              <Facebook className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-blue-600 transition-colors" size={20} />
              <input type="url" placeholder="https://facebook.com/username" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all" value={formData.social_links.facebook} onChange={(e) => setFormData({...formData, social_links: {...formData.social_links, facebook: e.target.value}})} />
            </div>
            <div className="relative group/input">
              <Send className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-blue-500 transition-colors" size={20} />
              <input type="url" placeholder="https://t.me/username" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={formData.social_links.telegram} onChange={(e) => setFormData({...formData, social_links: {...formData.social_links, telegram: e.target.value}})} />
            </div>
          </div>
        </div>

        <div className="pt-10">
          <button disabled={saving} type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 group/btn">
            {saving ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> ធ្វើបច្ចុប្បន្នភាព</>}
          </button>
        </div>
      </form>
    </div>
  );
}
