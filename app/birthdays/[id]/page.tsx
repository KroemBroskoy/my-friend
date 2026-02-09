'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../../components/layout/Navbar';
import MessageModal from '../../components/directory/MessageModal';
import { 
  Loader2, 
  Gift, 
  ArrowLeft, 
  Heart, 
  MapPin, 
  Calendar,
  Cake,
  PartyPopper,
  Sparkles,
  Edit2,
  Trash2,
  X,
  Camera,
  Upload,
  Save,
  Layers,
  BookOpen,
  ChevronDown,
  Instagram,
  Facebook,
  Send,
  CheckCircle2,
  User as UserIcon
} from 'lucide-react';
import Link from 'next/link';

export default function BirthdayCelebrationPage() {
  const { id } = useParams();
  const router = useRouter();
  const [friend, setFriend] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isWishModalOpen, setIsWishModalOpen] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [dbGroups, setDbGroups] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    birthday: '',
    location: '',
    closeness_level: 3,
    circle: 'ទាំងអស់',
    is_featured: false,
    social_links: {
      instagram: '',
      facebook: '',
      telegram: ''
    }
  });

  const supabase = createClient();

  useEffect(() => {
    fetchFriendData();
    fetchGroups();
  }, [id]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  async function fetchGroups() {
    const { data } = await supabase.from('groups').select('name').order('name');
    if (data) setDbGroups(data as any);
  }

  async function fetchFriendData() {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        setIsAdmin(profile?.role === 'admin');
      }

      const { data, error } = await supabase.from('friends').select('*').eq('id', id).single();
      if (error) throw error;
      
      setFriend(data);
      setFormData({
        name: data.name || '',
        bio: data.bio || '',
        birthday: data.birthday || '',
        location: data.location || '',
        closeness_level: data.closeness_level || 3,
        circle: data.circle || 'ទាំងអស់',
        is_featured: data.is_featured || false,
        social_links: data.social_links || { instagram: '', facebook: '', telegram: '' }
      });
      setAvatarPreview(data.avatar_url);
      setCoverPreview(data.cover_url);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }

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
    await supabase.storage.from(bucket).upload(fileName, file);
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleUpdateFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let avatar_url = friend.avatar_url;
      let cover_url = friend.cover_url;
      if (avatarFile) avatar_url = await uploadImage(avatarFile, 'avatars');
      if (coverFile) cover_url = await uploadImage(coverFile, 'covers');

      const { error } = await supabase.from('friends').update({ 
        ...formData, 
        avatar_url, 
        cover_url, 
        updated_at: new Date().toISOString() 
      }).eq('id', id);

      if (error) throw error;

      showToast('បានធ្វើបច្ចុប្បន្នភាពដោយជោគជ័យ!');
      setShowEditModal(false);
      fetchFriendData();
    } catch (err: any) {
      showToast('កំហុស៖ ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('តើអ្នកប្រាកដថាចង់លុបមិត្តភក្តិនេះមែនទេ?')) return;
    try {
      const { error } = await supabase.from('friends').delete().eq('id', id);
      if (error) throw error;
      router.push('/birthdays');
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#050505] flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>;
  if (!friend) return <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-white"><h1 className="text-2xl font-black mb-4">រកមិនឃើញមិត្តភក្តិទេ</h1><Link href="/birthdays" className="text-indigo-500 font-bold hover:underline">ត្រឡប់ទៅកាន់ប្រតិទិន</Link></div>;

  const birthDate = new Date(friend.birthday);
  const KH_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const YEARS = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i);
  const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
  const allGroups = Array.from(new Set(['ទាំងអស់', 'សាកលវិទ្យាល័យ', 'វិទ្យាល័យ', 'ការងារ', 'អ្នកលេងហ្គេម', ...dbGroups.map((g: any) => g.name)]));

  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden font-sans">
      <Navbar />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-10 right-10 z-[200] animate-in slide-in-from-bottom-5 duration-500">
          <div className={`flex items-center gap-4 px-8 py-5 rounded-[24px] shadow-2xl border-2 ${
            toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
          } backdrop-blur-2xl min-w-[300px]`}>
            <div className={`p-2 rounded-full ${toast.type === 'success' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
              {toast.type === 'success' ? <CheckCircle2 size={24} /> : <X size={24} />}
            </div>
            <div>
              <p className="font-black text-sm uppercase tracking-widest leading-none mb-1">{toast.type === 'success' ? 'ជោគជ័យ' : 'មានបញ្ហា'}</p>
              <p className="font-bold text-white/80">{toast.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Immersive Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-pink-600/15 rounded-full blur-[120px]"></div>
      </div>

      <main className="relative z-10 pt-32 pb-20 container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-zinc-500 hover:text-white font-bold transition-colors group">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> ត្រឡប់ទៅកាន់ប្រតិទិន
          </button>

          {isAdmin && (
            <div className="flex gap-3">
              <button onClick={() => setShowEditModal(true)} className="p-3 bg-white/5 hover:bg-indigo-600 text-zinc-400 hover:text-white rounded-2xl border border-white/10 transition-all">
                <Edit2 size={20} />
              </button>
              <button onClick={handleDelete} className="p-3 bg-white/5 hover:bg-rose-600 text-zinc-400 hover:text-white rounded-2xl border border-white/10 transition-all">
                <Trash2 size={20} />
              </button>
            </div>
          )}
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <div className="relative animate-in fade-in zoom-in duration-1000">
              <div className="relative aspect-[4/5] rounded-[60px] overflow-hidden group shadow-[0_0_50px_rgba(99,102,241,0.2)] flex items-center justify-center">
                <div className="absolute w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_90deg,#6366f1_180deg,#a855f7_270deg,#ec4899_360deg)] animate-rotate opacity-100"></div>
                <div className="relative w-[calc(100%-8px)] h-[calc(100%-8px)] rounded-[56px] overflow-hidden bg-[#050505] z-10">
                  <img src={friend.avatar_url || `https://i.pravatar.cc/800?u=${friend.id}`} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={friend.name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                </div>
                <div className="absolute inset-0 rounded-[60px] border border-white/10 z-20 pointer-events-none"></div>
              </div>
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-pink-500 rounded-3xl rotate-12 flex items-center justify-center shadow-2xl animate-bounce z-30">
                <Cake className="text-white" size={40} />
              </div>
            </div>

            <div className="space-y-12 animate-in fade-in slide-in-from-right-8 duration-1000">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-rose-500/20 rounded-2xl text-rose-500"><PartyPopper size={32} /></div>
                <h2 className="text-2xl font-black text-rose-500 uppercase tracking-widest">រីករាយថ្ងៃកំណើត!</h2>
              </div>
              <div>
                <span className="block text-6xl lg:text-[110px] font-black text-indigo-500 tracking-tighter leading-[1.2] uppercase">{friend.name}</span>
                {friend.bio && <p className="text-zinc-300 text-lg lg:text-xl font-medium leading-relaxed max-w-xl mt-8">{friend.bio}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shrink-0"><Cake className="text-white" size={24} /></div>
                  <div><p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-1">ថ្ងៃខួបកំណើត</p><p className="text-white font-bold">{birthDate.toLocaleDateString('km-KH', { month: 'long', day: 'numeric' })}</p></div>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center shadow-lg shrink-0"><MapPin className="text-indigo-500" size={24} /></div>
                  <div><p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-1">ទីតាំង</p><p className="text-white font-bold">{friend.location || 'ផែនដី'}</p></div>
                </div>
              </div>

              <div className="pt-10 border-t border-white/5 flex flex-col sm:flex-row gap-4">
                <Link href={`/directory/${friend.id}`} className="flex-1 bg-white text-black py-5 rounded-[24px] font-black text-center hover:bg-zinc-200 transition-all shadow-xl">មើលព័ត៌មានលម្អិត</Link>
                <button onClick={() => setIsWishModalOpen(true)} className="flex-1 bg-indigo-600 text-white py-5 rounded-[24px] font-black flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20"><Gift size={20} /> ផ្ញើសារជូនពរ</button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Edit Friend Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-[#030712]/90 backdrop-blur-xl" onClick={() => setShowEditModal(false)}></div>
          <div className="relative w-full max-w-4xl bg-[#0d1117] border border-white/10 rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[95vh] flex flex-col">
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
              <h2 className="text-2xl font-black text-white tracking-tighter flex items-center gap-3"><Edit2 className="text-indigo-500" /> កែសម្រួលមិត្តភក្តិ</h2>
              <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-rose-600/20 text-zinc-500 hover:text-rose-500 rounded-xl transition-all"><X size={24} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 sm:p-12 scrollbar-hide">
              <form onSubmit={handleUpdateFriend} className="space-y-12">
                <div className="space-y-4">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">រូបភាពគម្រប (Cover)</label>
                  <div className="relative h-48 w-full bg-white/5 rounded-[32px] overflow-hidden border-2 border-dashed border-white/10 group transition-all hover:border-indigo-500/50">
                    {coverPreview ? (
                      <>
                        <img src={coverPreview} className="w-full h-full object-cover" alt="" />
                        <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                          <Upload size={24} className="text-white" />
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) { setCoverFile(e.target.files[0]); setCoverPreview(URL.createObjectURL(e.target.files[0])); } }} />
                        </label>
                      </>
                    ) : (
                      <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                        <Camera size={32} className="text-zinc-600 mb-2" /><span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">បញ្ចូលរូបភាពគម្រប</span>
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) { setCoverFile(e.target.files[0]); setCoverPreview(URL.createObjectURL(e.target.files[0])); } }} />
                      </label>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                  <div className="flex flex-col items-center">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-4">រូបភាពតំណាង</label>
                    <div className="relative w-40 h-40 bg-white/5 rounded-[40px] overflow-hidden border-4 border-white/10 shadow-2xl group">
                      {avatarPreview ? (
                        <img src={avatarPreview} className="w-full h-full object-cover" alt="" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-700"><UserIcon size={48} /></div>
                      )}
                      <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Upload size={24} className="text-white" />
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => { if (e.target.files?.[0]) { setAvatarFile(e.target.files[0]); setAvatarPreview(URL.createObjectURL(e.target.files[0])); } }} />
                      </label>
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-6">
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ឈ្មោះពេញ</label>
                      <div className="relative group/input">
                        <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                        <input required type="text" placeholder="ឈ្មោះពេញ" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><Layers size={14} /> ក្រុម</label>
                      <div className="relative group/select">
                        <select required className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-white outline-none appearance-none cursor-pointer focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.circle} onChange={(e) => setFormData({...formData, circle: e.target.value})}>
                          {allGroups.map(g => <option key={g} value={g} className="bg-zinc-900">{g}</option>)}
                        </select>
                        <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500" size={20} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><BookOpen size={14} /> រឿងរ៉ាវ (Bio)</label>
                  <textarea rows={4} placeholder="រៀបរាប់បន្តិចបន្តួច..." className="w-full bg-white/5 border border-white/10 rounded-[32px] py-6 px-8 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none leading-relaxed" value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><MapPin size={14} /> ទីតាំង</label>
                    <div className="relative group/input">
                      <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                      <input type="text" placeholder="ទីតាំង" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><Calendar size={14} /> ថ្ងៃខួបកំណើត</label>
                    <div className="grid grid-cols-3 gap-2">
                      <select className="bg-white/5 border border-white/10 rounded-2xl py-5 px-2 text-white outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-center" value={formData.birthday ? parseInt(formData.birthday.split('-')[2]) : ''} onChange={(e) => handleDateChange('day', e.target.value)}>
                        <option value="">ថ្ងៃ</option>
                        {DAYS.map(d => <option key={d} value={d} className="bg-zinc-900">{d}</option>)}
                      </select>
                      <select className="bg-white/5 border border-white/10 rounded-2xl py-5 px-2 text-white outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-center" value={formData.birthday ? parseInt(formData.birthday.split('-')[1]) : ''} onChange={(e) => handleDateChange('month', e.target.value)}>
                        <option value="">ខែ</option>
                        {KH_MONTHS.map((m, i) => <option key={m} value={i+1} className="bg-zinc-900">{m}</option>)}
                      </select>
                      <select className="bg-white/5 border border-white/10 rounded-2xl py-5 px-2 text-white outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-center" value={formData.birthday ? formData.birthday.split('-')[0] : ''} onChange={(e) => handleDateChange('year', e.target.value)}>
                        <option value="">ឆ្នាំ</option>
                        {YEARS.map(y => <option key={y} value={y} className="bg-zinc-900">{y}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-[32px] space-y-4">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2"><Heart size={14} className="text-rose-500" /> កម្រិតភាពជិតស្និទ្ធ: {formData.closeness_level}</label>
                    <input type="range" min="1" max="5" className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-600" value={formData.closeness_level} onChange={(e) => setFormData({...formData, closeness_level: parseInt(e.target.value)})} />
                  </div>
                  <div className="flex items-center gap-4 p-6 bg-indigo-500/5 rounded-[32px] border border-indigo-500/10 cursor-pointer transition-all hover:bg-indigo-500/10" onClick={() => setFormData({...formData, is_featured: !formData.is_featured})}>
                    <div className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all ${formData.is_featured ? 'bg-indigo-600 border-indigo-600' : 'border-white/10'}`}>
                      {formData.is_featured && <CheckCircle2 size={20} className="text-white" />}
                    </div>
                    <div><p className="text-sm font-black text-white uppercase">បង្ហាញក្នុងបញ្ជីពិសេស</p></div>
                  </div>
                </div>
                <div className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">បណ្តាញសង្គម (Link Profile)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="relative group/input">
                      <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                      <input type="url" placeholder="IG Link" className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-xs text-white outline-none focus:ring-2 focus:ring-pink-500" value={formData.social_links.instagram} onChange={(e) => setFormData({...formData, social_links: {...formData.social_links, instagram: e.target.value}})} />
                    </div>
                    <div className="relative group/input">
                      <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                      <input type="url" placeholder="FB Link" className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-xs text-white outline-none focus:ring-2 focus:ring-blue-600" value={formData.social_links.facebook} onChange={(e) => setFormData({...formData, social_links: {...formData.social_links, facebook: e.target.value}})} />
                    </div>
                    <div className="relative group/input">
                      <Send className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                      <input type="url" placeholder="TG Link" className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-xs text-white outline-none focus:ring-2 focus:ring-sky-500" value={formData.social_links.telegram} onChange={(e) => setFormData({...formData, social_links: {...formData.social_links, telegram: e.target.value}})} />
                    </div>
                  </div>
                </div>
                <div className="pt-6">
                  <button disabled={saving} type="submit" className="w-full bg-indigo-600 text-white py-6 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
                    {saving ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> ធ្វើបច្ចុប្បន្នភាព</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <MessageModal friend={friend} isOpen={isWishModalOpen} onClose={() => setIsWishModalOpen(false)} />
    </div>
  );
}
