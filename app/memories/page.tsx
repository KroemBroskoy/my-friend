'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import { createClient } from '@/lib/supabase/client';
import { 
  Loader2, 
  MapPin, 
  Calendar, 
  Users, 
  Image as ImageIcon, 
  Search, 
  X, 
  Clock,
  Plus,
  Camera,
  Upload,
  Save,
  CheckCircle2,
  BookOpen,
  ChevronDown,
  Edit2,
  Trash2,
  Images
} from 'lucide-react';
import Link from 'next/link';

type MemoryRow = {
  id?: string;
  date: string;
  title: string;
  location?: string;
  memory_participants?: { friend_id: string; friends?: { name: string; avatar_url?: string } }[];
  [key: string]: unknown;
};

type FriendOption = { id: string; name: string };

export default function MemoriesPage() {
  const [memories, setMemories] = useState<MemoryRow[]>([]);
  const [friends, setFriends] = useState<FriendOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('ទាំងអស់');
  const [selectedFriendId, setSelectedFriendId] = useState('ទាំងអស់');
  const [isAdmin, setIsAdmin] = useState(false);

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentMemory, setCurrentMemory] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  
  // Multiple Images State
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);
  
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    location: '',
  });
  
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  async function fetchData() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        setIsAdmin(profile?.role === 'admin');
      }

      const { data: memData, error: memError } = await supabase
        .from('memories')
        .select(`
          *,
          memory_participants (
            friend_id,
            friends (
              name,
              avatar_url
            )
          )
        `)
        .order('date', { ascending: false });

      if (memError) throw memError;
      setMemories((memData || []) as MemoryRow[]);

      const { data: friendsData } = await supabase.from('friends').select('id, name').order('name');
      setFriends((friendsData || []) as FriendOption[]);

    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setGalleryFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setGalleryPreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeGalleryImage = (index: number) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (files: File[]) => {
    const urls = [];
    for (const file of files) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      await supabase.storage.from('memories').upload(fileName, file);
      const { data } = supabase.storage.from('memories').getPublicUrl(fileName);
      urls.push(data.publicUrl);
    }
    return urls;
  };

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (galleryFiles.length === 0) return showToast('សូមជ្រើសរើសរូបភាពយ៉ាងហោចណាស់ ១ សន្លឹក', 'error');
    
    setSaving(true);
    try {
      const imageUrls = await uploadImages(galleryFiles);
      const main_image_url = imageUrls[0];
      const gallery_images = imageUrls;

      const { error } = await supabase.from('memories').insert([{ 
        ...formData, 
        main_image_url, 
        gallery_images 
      }]);
      
      if (error) throw error;

      showToast('បានបន្ថែមការចងចាំថ្មី!');
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      showToast('កំហុស៖ ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (memory: any) => {
    setCurrentMemory(memory);
    setFormData({
      title: memory.title,
      description: memory.description,
      date: memory.date,
      location: memory.location || '',
    });
    setGalleryPreviews(memory.gallery_images || [memory.main_image_url]);
    setShowEditModal(true);
  };

  const handleUpdateMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let gallery_images = currentMemory.gallery_images || [];
      
      // If new files selected, upload them and add to existing gallery
      if (galleryFiles.length > 0) {
        const newUrls = await uploadImages(galleryFiles);
        gallery_images = [...gallery_images, ...newUrls];
      }

      const { error } = await supabase
        .from('memories')
        .update({ 
          ...formData, 
          gallery_images,
          main_image_url: gallery_images[0] 
        })
        .eq('id', currentMemory.id);

      if (error) throw error;

      showToast('បានធ្វើបច្ចុប្បន្នភាពការចងចាំ!');
      setShowEditModal(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      showToast('កំហុស៖ ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    if (!confirm('តើអ្នកប្រាកដថាចង់លុបការចងចាំនេះមែនទេ?')) return;
    try {
      const { error } = await supabase.from('memories').delete().eq('id', id);
      if (error) throw error;
      showToast('បានលុបការចងចាំរួចរាល់!');
      fetchData();
    } catch (err: any) {
      showToast('កំហុស៖ ' + err.message, 'error');
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', date: new Date().toISOString().split('T')[0], location: '' });
    setGalleryFiles([]);
    setGalleryPreviews([]);
    setCurrentMemory(null);
  };

  const years = ['ទាំងអស់', ...new Set(memories.map(m => new Date(m.date).getFullYear().toString()))].sort((a, b) => b.localeCompare(a));

  const filteredMemories = memories.filter((m) => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (m.location && m.location.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesYear = selectedYear === 'ទាំងអស់' || new Date(m.date).getFullYear().toString() === selectedYear;
    const matchesFriend = selectedFriendId === 'ទាំងអស់' || (m.memory_participants ?? []).some((p) => p.friend_id === selectedFriendId);
    return matchesSearch && matchesYear && matchesFriend;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedYear('ទាំងអស់');
    setSelectedFriendId('ទាំងអស់');
  };

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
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

      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
            <div>
              <h1 className="text-2xl lg:text-3xl font-black tracking-tighter text-white mb-3 leading-tight">
                ការចងចាំ <span className="text-indigo-600">រួមគ្នា</span>
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input 
                  type="text" 
                  placeholder="ស្វែងរកការចងចាំ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm text-white"
                />
              </div>
              {(searchQuery !== '' || selectedYear !== 'ទាំងអស់' || selectedFriendId !== 'ទាំងអស់') && (
                <button onClick={clearFilters} className="bg-white/5 text-zinc-400 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all border border-white/10">
                  <X size={18} /> សម្អាត
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-12">
            <aside className="hidden lg:block w-64 space-y-10 shrink-0">
              <div>
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 mb-6 flex items-center gap-2">
                  <Clock size={14} /> បន្ទាត់ពេលវេលា
                </h4>
                <div className="space-y-2">
                  {years.map(year => (
                    <button 
                      key={year}
                      onClick={() => setSelectedYear(year)}
                      className={`block w-full text-left px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                        selectedYear === year ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-zinc-500 hover:bg-white/5'
                      }`}
                    >
                      {year === 'ទាំងអស់' ? 'គ្រប់ពេល' : year}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 mb-6 flex items-center gap-2">
                  <Users size={14} /> ជាមួយមិត្តភក្តិ
                </h4>
                <select 
                  value={selectedFriendId}
                  onChange={(e) => setSelectedFriendId(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm font-bold text-zinc-500 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                >
                  <option value="ទាំងអស់">អ្នករាល់គ្នា</option>
                  {friends.map((f: any) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              {isAdmin && (
                <div className="relative group rounded-[32px] overflow-hidden shadow-2xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-transparent to-purple-600/10 pointer-events-none"></div>
                  <div className="absolute inset-0 bg-white/5 backdrop-blur-xl border border-white/10 group-hover:border-indigo-500/20 transition-colors duration-500 rounded-[32px] pointer-events-none"></div>
                  <div className="relative z-10 p-8">
                    <h4 className="font-black text-xl text-white mb-6 leading-tight">មានរឿងថ្មី?</h4>
                    <button onClick={() => setShowAddModal(true)} className="w-full inline-flex items-center justify-center gap-3 bg-indigo-600 text-white px-4 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 text-[10px]">
                      <Plus size={14} /> បន្ថែមការចងចាំ
                    </button>
                  </div>
                </div>
              )}
            </aside>

            <div className="flex-1">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
                  <p className="text-zinc-500 font-bold">កំពុងរៀបចំ...</p>
                </div>
              ) : filteredMemories.length > 0 ? (
                <div className="columns-1 sm:columns-2 xl:columns-3 2xl:columns-4 3xl:columns-5 gap-8 space-y-8">
                  {filteredMemories.map((memory: any) => (
                    <div key={memory.id} className="break-inside-avoid relative group">
                      <Link 
                        href={`/memories/${memory.id}`}
                        className="block bg-white/5 backdrop-blur-xl rounded-[32px] overflow-hidden border border-white/10 shadow-sm hover:shadow-2xl transition-all duration-500"
                      >
                        <div className="relative">
                          <img src={memory.main_image_url} alt={memory.title} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105" />
                          <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-widest">
                            {new Date(memory.date).getFullYear()}
                          </div>
                        </div>
                        <div className="p-8">
                          <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold uppercase tracking-widest mb-3">
                            <Calendar size={14} />
                            {new Date(memory.date).toLocaleDateString('km-KH', { month: 'long', day: 'numeric' })}
                            <span className="w-1 h-1 bg-zinc-500 rounded-full mx-1"></span>
                            <MapPin size={14} />
                            {memory.location || 'គ្រប់ទីកន្លែង'}
                          </div>
                          <h3 className="text-2xl font-black text-white mb-4 tracking-tight group-hover:text-indigo-600 transition-colors">{memory.title}</h3>
                          <p className="text-zinc-400 text-sm leading-relaxed mb-6 line-clamp-3">{memory.description}</p>
                        </div>
                      </Link>

                      {isAdmin && (
                        <div className="absolute top-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                          <button onClick={() => handleEditClick(memory)} className="p-3 bg-white/10 backdrop-blur-md text-white rounded-2xl hover:bg-indigo-600 transition-all border border-white/10">
                            <Edit2 size={18} />
                          </button>
                          <button onClick={() => handleDeleteMemory(memory.id)} className="p-3 bg-white/10 backdrop-blur-md text-white rounded-2xl hover:bg-rose-600 transition-all border border-white/10">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white/5 backdrop-blur-xl rounded-[40px] border border-dashed border-white/10">
                  <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ImageIcon className="text-zinc-500" size={32} />
                  </div>
                  <h3 className="text-xl font-black text-white mb-2">មិនទាន់មានការចងចាំទេ</h3>
                  <p className="text-zinc-500 max-w-xs mx-auto">ពេលវេលាដ៏ល្អបំផុតមិនទាន់ត្រូវបានកត់ត្រាទុកនៅឡើយទេ។</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Add/Edit Memory Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-[#030712]/90 backdrop-blur-xl" onClick={() => { setShowAddModal(false); setShowEditModal(false); resetForm(); }}></div>
          <div className="relative w-full max-w-3xl bg-[#0d1117] border border-white/10 rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[95vh] flex flex-col">
            
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
              <h2 className="text-2xl font-black text-white tracking-tighter flex items-center gap-3">
                {showAddModal ? <Plus className="text-indigo-500" /> : <Edit2 className="text-indigo-500" />}
                {showAddModal ? 'បន្ថែមការចងចាំថ្មី' : 'កែសម្រួលការចងចាំ'}
              </h2>
              <button onClick={() => { setShowAddModal(false); setShowEditModal(false); resetForm(); }} className="p-2 hover:bg-rose-600/20 text-zinc-500 hover:text-rose-500 rounded-xl transition-all">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 sm:p-12 scrollbar-hide">
              <form onSubmit={showAddModal ? handleAddMemory : handleUpdateMemory} className="space-y-10">
                
                {/* Multiple Images Upload */}
                <div className="space-y-4">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2">
                    <Images size={14} className="text-indigo-500" /> វិចិត្រសាលរូបភាព (Gallery)
                  </label>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {galleryPreviews.map((src, index) => (
                      <div key={index} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                        <img src={src} className="w-full h-full object-cover" alt="" />
                        <button 
                          type="button" 
                          onClick={() => removeGalleryImage(index)}
                          className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    <label className="relative aspect-square rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all group">
                      <Camera size={24} className="text-zinc-600 mb-2 group-hover:scale-110 transition-transform" />
                      <span className="text-[8px] font-black uppercase tracking-widest text-zinc-600">បន្ថែមរូបភាព</span>
                      <input type="file" className="hidden" accept="image/*" multiple onChange={handleGalleryChange} />
                    </label>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ចំណងជើង</label>
                    <div className="relative group/input">
                      <ImageIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                      <input required type="text" placeholder="ចំណងជើង" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ទីតាំង</label>
                      <div className="relative group/input">
                        <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                        <input type="text" placeholder="ទីតាំង" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">កាលបរិច្ឆេទ</label>
                      <div className="relative group/input">
                        <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                        <input required type="date" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><BookOpen size={14} /> ការរៀបរាប់</label>
                    <textarea rows={4} placeholder="តើមានរឿងអ្វីកើតឡើងខ្លះ?" className="w-full bg-white/5 border border-white/10 rounded-[32px] py-6 px-8 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none leading-relaxed" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
                  </div>
                </div>

                <div className="pt-6">
                  <button disabled={saving} type="submit" className="w-full bg-indigo-600 text-white py-6 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
                    {saving ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> {showAddModal ? 'រក្សាទុកការចងចាំ' : 'ធ្វើបច្ចុប្បន្នភាព'}</>}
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
