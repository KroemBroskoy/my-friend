'use client';

import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Image as ImageIcon, 
  Heart, 
  MapPin, 
  TrendingUp, 
  Plus, 
  MoreVertical, 
  Loader2, 
  Sparkles, 
  Lightbulb,
  X,
  Camera,
  Upload,
  Save,
  CheckCircle2,
  Layers,
  BookOpen,
  ChevronDown,
  Instagram,
  Facebook,
  Send,
  BarChart3,
  PieChart,
  Activity,
  Calendar
} from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function AdminOverview() {
  const [stats, setStats] = useState([
    { name: 'មិត្តភក្តិសរុប', value: '0', change: 'ថេរ', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { name: 'ការចងចាំ', value: '0', change: 'ថេរ', icon: ImageIcon, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { name: 'មិត្តជិតស្និទ្ធ', value: '0', change: 'ថេរ', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10' },
    { name: 'ទីតាំង', value: '0', change: 'ថេរ', icon: MapPin, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ]);
  const [recentFriends, setRecentFriends] = useState<any[]>([]);
  const [closenessStats, setClosenessStats] = useState<number[]>([0, 0, 0, 0, 0]); // Levels 1-5
  const [totalFriendsCount, setTotalFriendsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dbStatus, setDbStatus] = useState<'online' | 'offline'>('online');
  const [storageRemaining, setStorageRemaining] = useState(100);

  // Modal & Toast State
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [dbGroups, setDbGroups] = useState<any[]>([]);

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
    fetchDashboardData();
    fetchGroups();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  async function fetchGroups() {
    const { data } = await supabase.from('groups').select('name').order('name');
    if (data) setDbGroups(data as any);
  }

  async function fetchDashboardData() {
    try {
      const [friendsRes, memoriesRes] = await Promise.all([
        supabase.from('friends').select('*'),
        supabase.from('memories').select('*', { count: 'exact', head: true })
      ]);

      const allFriends = friendsRes.data || [];
      const totalFriends = allFriends.length;
      setTotalFriendsCount(totalFriends);
      const totalMemories = memoriesRes.count || 0;
      const totalBesties = allFriends.filter((f: any) => f.closeness_level >= 4).length;
      const uniqueLocations = new Set(allFriends.map((f: any) => f.location).filter(Boolean)).size;

      const distribution = [0, 0, 0, 0, 0];
      allFriends.forEach((f: any) => {
        if (f.closeness_level >= 1 && f.closeness_level <= 5) {
          distribution[f.closeness_level - 1]++;
        }
      });
      setClosenessStats(distribution);

      setStats([
        { name: 'មិត្តភក្តិសរុប', value: totalFriends.toString(), change: 'ថេរ', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        { name: 'ការចងចាំ', value: totalMemories.toString(), change: 'ថេរ', icon: ImageIcon, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        { name: 'មិត្តជិតស្និទ្ធ', value: totalBesties.toString(), change: 'ថេរ', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10' },
        { name: 'ទីតាំង', value: uniqueLocations.toString(), change: 'ថេរ', icon: MapPin, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
      ]);

      const { data: recent } = await supabase.from('friends').select('*').order('created_at', { ascending: false }).limit(5);
      setRecentFriends(recent || []);

    } catch (err) {
      console.error('Error:', err);
      setDbStatus('offline');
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
    const fileName = `${Math.random()}.${fileExt}`;
    await supabase.storage.from(bucket).upload(fileName, file);
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let avatar_url = '';
      let cover_url = '';
      if (avatarFile) avatar_url = await uploadImage(avatarFile, 'avatars');
      if (coverFile) cover_url = await uploadImage(coverFile, 'covers');

      const { error } = await supabase.from('friends').insert([{ ...formData, avatar_url, cover_url, updated_at: new Date().toISOString() }]);
      if (error) throw error;

      showToast('បានបន្ថែមមិត្តភក្តិដោយជោគជ័យ!');
      setShowAddModal(false);
      resetForm();
      fetchDashboardData();
    } catch (err: any) {
      showToast('កំហុស៖ ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', bio: '', birthday: '', location: '', closeness_level: 3, circle: 'ទាំងអស់', is_featured: false, social_links: { instagram: '', facebook: '', telegram: '' } });
    setAvatarPreview(null);
    setCoverPreview(null);
    setAvatarFile(null);
    setCoverFile(null);
  };

  const KH_MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const YEARS = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i);
  const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
  const allGroups = Array.from(new Set(['ទាំងអស់', 'សាកលវិទ្យាល័យ', 'វិទ្យាល័យ', 'ការងារ', 'អ្នកលេងហ្គេម', ...dbGroups.map((g: any) => g.name)]));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  const maxCloseness = Math.max(...closenessStats, 1);

  return (
    <div className="space-y-12">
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

      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-white mb-3 leading-tight">សួស្តីមកកាន់ផ្ទាំងគ្រប់គ្រង!</h1>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-white text-black px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-indigo-600 hover:text-white transition-all shadow-2xl hover:scale-105 active:scale-95"
        >
          <Plus size={22} /> បន្ថែមមិត្តភក្តិថ្មី
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white/5 backdrop-blur-xl p-8 rounded-[40px] border border-white/10 shadow-sm hover:border-white/20 transition-all group">
            <div className="flex items-center justify-between mb-6">
              <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center ${stat.color} shadow-lg`}>
                <stat.icon size={28} />
              </div>
              <div className={`flex items-center gap-1.5 ${stat.change === 'ថេរ' ? 'text-zinc-500' : 'text-emerald-500'} text-xs font-black uppercase tracking-widest`}>
                <TrendingUp size={14} /> {stat.change}
              </div>
            </div>
            <p className="text-zinc-500 text-xs font-black uppercase tracking-[0.2em] mb-2">{stat.name}</p>
            <h3 className="text-4xl font-black text-white tracking-tighter">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts & Visual Data */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl rounded-[48px] border border-white/10 p-10 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-12 relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <Activity size={20} />
              </div>
              <h3 className="font-black text-2xl text-white tracking-tighter">ស្ថិតិភាពជិតស្និទ្ធ</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
                <span className="text-[10px] font-black text-zinc-500 uppercase">ធម្មតា</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <span className="text-[10px] font-black text-zinc-500 uppercase">ជិតស្និទ្ធ</span>
              </div>
            </div>
          </div>
          
          <div className="relative h-72 px-4">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none px-4 pb-12">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-full border-t border-white/5 h-0"></div>
              ))}
            </div>

            <div className="relative h-full flex items-end justify-between gap-6 z-10 pb-12">
              {closenessStats.map((count, i) => {
                const percentage = totalFriendsCount > 0 ? Math.round((count / totalFriendsCount) * 100) : 0;
                const isHighLevel = i >= 3;
                
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-4 group h-full">
                    <div className="relative w-full flex flex-col items-center justify-end h-full">
                      <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 bg-white text-black text-[10px] font-black px-3 py-1.5 rounded-xl shadow-2xl z-20 whitespace-nowrap">
                        {count} នាក់ ({percentage}%)
                      </div>
                      <div className={`absolute bottom-0 w-full max-w-[50px] h-0 group-hover:h-full transition-all duration-700 blur-2xl opacity-0 group-hover:opacity-20 ${isHighLevel ? 'bg-rose-500' : 'bg-indigo-500'}`}></div>
                      <div 
                        style={{ height: `${(count / maxCloseness) * 100}%` }}
                        className={`w-full max-w-[50px] rounded-2xl transition-all duration-1000 ease-out relative overflow-hidden ${
                          isHighLevel 
                            ? 'bg-gradient-to-t from-rose-600 via-rose-500 to-rose-400' 
                            : 'bg-gradient-to-t from-indigo-600 via-indigo-500 to-indigo-400'
                        } shadow-lg group-hover:scale-x-110 origin-bottom`}
                      >
                        <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10 skew-y-[-20deg] -translate-y-full group-hover:translate-y-full transition-transform duration-1000"></div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-0.5 mb-1">
                        {[...Array(i + 1)].map((_, star) => (
                          <Heart key={star} size={8} className={isHighLevel ? 'text-rose-500 fill-rose-500' : 'text-indigo-500 fill-indigo-500'} />
                        ))}
                      </div>
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">កម្រិត {i + 1}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white/5 backdrop-blur-xl rounded-[48px] p-10 text-white border border-white/10 shadow-sm h-full flex flex-col">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                <PieChart size={20} />
              </div>
              <h3 className="font-black text-2xl tracking-tighter">ស្ថានភាពប្រព័ន្ធ</h3>
            </div>
            <div className="space-y-8 flex-1">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-zinc-500">មូលដ្ឋានទិន្នន័យ</span>
                  <span className="text-emerald-500 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    Online
                  </span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-emerald-500/50"></div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-zinc-500">ទំហំផ្ទុក (Storage)</span>
                  <span className="text-white">{storageRemaining}% នៅសល់</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: `${storageRemaining}%` }}></div>
                </div>
              </div>
              <div className="mt-auto pt-8 border-t border-white/5">
                <div className="p-6 bg-indigo-600 rounded-[32px] shadow-xl shadow-indigo-600/20 relative overflow-hidden group/card">
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover/card:scale-150 transition-transform duration-700"></div>
                  <p className="text-indigo-100 text-xs font-black uppercase tracking-widest mb-2">សរុបមិត្តជិតស្និទ្ធ</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black">{closenessStats[3] + closenessStats[4]}</span>
                    <span className="text-sm font-bold text-indigo-200">នាក់</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white/5 backdrop-blur-xl rounded-[48px] border border-white/10 overflow-hidden shadow-sm">
        <div className="p-10 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-black text-2xl text-white tracking-tighter">បានបន្ថែមថ្មីៗ</h3>
          <Link href="/admin/friends" className="text-indigo-400 text-sm font-black uppercase tracking-widest hover:text-white transition-colors">មើលទាំងអស់</Link>
        </div>
        <div className="divide-y divide-white/5">
          {recentFriends.map((friend: any) => (
            <div key={friend.id} className="p-8 flex items-center justify-between hover:bg-white/5 transition-all group">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-white/5 rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                  <img src={friend.avatar_url || `https://i.pravatar.cc/150?u=${friend.id}`} className="w-full h-full object-cover" alt="" />
                </div>
                <div>
                  <h4 className="font-black text-lg text-white group-hover:text-indigo-400 transition-colors">{friend.name}</h4>
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">បានបន្ថែម {new Date(friend.created_at).toLocaleDateString('km-KH')} • {friend.circle}</p>
                </div>
              </div>
              <Link href={`/admin/friends/edit/${friend.id}`} className="p-3 bg-white/5 rounded-xl text-zinc-500 hover:text-white hover:bg-indigo-600 transition-all">
                <MoreVertical size={20} />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Add Friend Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-[#030712]/90 backdrop-blur-xl" onClick={() => setShowAddModal(false)}></div>
          <div className="relative w-full max-w-4xl bg-[#0d1117] border border-white/10 rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[95vh] flex flex-col">
            
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
              <h2 className="text-2xl font-black text-white tracking-tighter flex items-center gap-3">
                <Plus className="text-indigo-500" /> បន្ថែមមិត្តភក្តិថ្មី
              </h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-rose-600/20 text-zinc-500 hover:text-rose-500 rounded-xl transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 sm:p-12 scrollbar-hide">
              <form onSubmit={handleAddFriend} className="space-y-12">
                <div className="space-y-4">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">រូបភាពគម្រប (Cover)</label>
                  <div className="relative h-48 w-full bg-white/5 rounded-[32px] overflow-hidden border-2 border-dashed border-white/10 group transition-all hover:border-indigo-500/50">
                    {coverPreview ? (
                      <>
                        <img src={coverPreview} className="w-full h-full object-cover" alt="" />
                        <button type="button" onClick={() => { setCoverFile(null); setCoverPreview(null); }} className="absolute top-4 right-4 p-2 bg-black/60 text-white rounded-xl hover:bg-rose-600 transition-all">
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                        <Camera size={32} className="text-zinc-600 mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">បញ្ចូលរូបភាពគម្រប</span>
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setCoverFile(e.target.files[0]);
                            setCoverPreview(URL.createObjectURL(e.target.files[0]));
                          }
                        }} />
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
                        <div className="w-full h-full flex items-center justify-center text-zinc-700">
                          <Users size={48} />
                        </div>
                      )}
                      <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Upload size={24} className="text-white" />
                        <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setAvatarFile(e.target.files[0]);
                            setAvatarPreview(URL.createObjectURL(e.target.files[0]));
                          }
                        }} />
                      </label>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-6">
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ឈ្មោះពេញ</label>
                      <div className="relative group/input">
                        <Users className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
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
                      <select className="bg-white/5 border border-white/10 rounded-2xl py-5 px-2 text-white outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-center" onChange={(e) => handleDateChange('day', e.target.value)}>
                        <option value="">ថ្ងៃ</option>
                        {DAYS.map(d => <option key={d} value={d} className="bg-zinc-900">{d}</option>)}
                      </select>
                      <select className="bg-white/5 border border-white/10 rounded-2xl py-5 px-2 text-white outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-center" onChange={(e) => handleDateChange('month', e.target.value)}>
                        <option value="">ខែ</option>
                        {KH_MONTHS.map((m, i) => <option key={m} value={i+1} className="bg-zinc-900">{m}</option>)}
                      </select>
                      <select className="bg-white/5 border border-white/10 rounded-2xl py-5 px-2 text-white outline-none focus:ring-2 focus:ring-indigo-500 appearance-none text-center" onChange={(e) => handleDateChange('year', e.target.value)}>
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
                    <div>
                      <p className="text-sm font-black text-white uppercase">បង្ហាញក្នុងបញ្ជីពិសេស</p>
                    </div>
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
                    {saving ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> រក្សាទុកមិត្តភក្តិ</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
