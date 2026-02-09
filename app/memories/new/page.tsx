'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../../components/layout/Navbar';
import { 
  ArrowLeft, 
  Upload, 
  MapPin, 
  Calendar, 
  Save, 
  Loader2,
  X,
  Camera,
  Users,
  Check,
  Plus,
  Search,
  Layers
} from 'lucide-react';

function NewMemoryForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preSelectedFriendId = searchParams.get('friend_id');
  const supabase = createClient();
  
  const [loading, setLoading] = useState(false);
  const [friends, setFriends] = useState([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    location: ''
  });

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data } = await supabase.from('friends').select('*').order('name');
      if (data) {
        setFriends(data);
        if (preSelectedFriendId) {
          setSelectedFriends([preSelectedFriendId]);
        }
      }
    }
    fetchData();
  }, [preSelectedFriendId]);

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setImageFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const toggleFriend = (id: string) => {
    setSelectedFriends(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const filteredFriends = friends.filter((f: any) => 
    f.name.toLowerCase().includes(tagSearch.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (imageFiles.length === 0) return alert('សូមបញ្ចូលរូបភាពយ៉ាងហោចណាស់មួយសន្លឹក!');
    setLoading(true);

    try {
      const uploadedUrls = [];
      for (const file of imageFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('memories').upload(fileName, file);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('memories').getPublicUrl(fileName);
        uploadedUrls.push(urlData.publicUrl);
      }

      const { data: memoryData, error: memoryError } = await supabase
        .from('memories')
        .insert([{ 
          ...formData, 
          main_image_url: uploadedUrls[0],
          gallery_images: uploadedUrls 
        }])
        .select()
        .single();

      if (memoryError) throw memoryError;

      if (selectedFriends.length > 0) {
        const participants = selectedFriends.map(friendId => ({
          memory_id: memoryData.id,
          friend_id: friendId
        }));
        await supabase.from('memory_participants').insert(participants);
      }

      router.push('/memories');
      router.refresh();
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex items-center gap-6 mb-12">
            <button onClick={() => router.back()} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all border border-white/10 text-zinc-400 hover:text-white">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-4xl font-black tracking-tighter text-white">កត់ត្រាការចងចាំថ្មី</h1>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-12">
            <div className="space-y-6">
              <label className="block text-sm font-black uppercase tracking-[0.2em] text-zinc-500 px-1">វិចិត្រសាលរូបភាព (Gallery)</label>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative aspect-square rounded-[32px] overflow-hidden border border-white/10 group shadow-xl">
                    <img src={preview} className="w-full h-full object-cover" alt="" />
                    <button type="button" onClick={() => removeImage(index)} className="absolute top-3 right-3 p-2 bg-black/60 backdrop-blur-md text-white rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-600">
                      <X size={16} />
                    </button>
                    {index === 0 && (
                      <div className="absolute bottom-3 left-3 bg-indigo-600 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-lg shadow-lg">រូបភាពចម្បង</div>
                    )}
                  </div>
                ))}
                <label className="aspect-square rounded-[32px] border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all group hover:border-indigo-500/50">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-zinc-500 group-hover:scale-110 transition-transform">
                    <Plus size={28} />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mt-3">បន្ថែមរូបភាព</span>
                  <input type="file" className="hidden" accept="image/*" multiple onChange={handleImagesChange} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-7 space-y-8">
                <div className="space-y-8 bg-white/5 backdrop-blur-xl p-10 rounded-[48px] border border-white/10 shadow-2xl">
                  <div className="space-y-3">
                    <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1">ចំណងជើងនៃការចងចាំ</label>
                    <input required type="text" placeholder="ឧទាហរណ៍៖ ដំណើរកម្សាន្តនៅមាត់បឹង" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-lg font-bold text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1 flex items-center gap-2"><Calendar size={18} className="text-indigo-500" /> កាលបរិច្ឆេទ</label>
                      <input type="date" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1 flex items-center gap-2"><MapPin size={18} className="text-indigo-500" /> ទីតាំង</label>
                      <input type="text" placeholder="តើវាបានកើតឡើងនៅឯណា?" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-black uppercase tracking-widest text-zinc-400 px-1">រឿងរ៉ាវនៃការចងចាំ</label>
                    <textarea rows={8} placeholder="រៀបរាប់អំពីព័ត៌មានលម្អិតនៃគ្រានេះ..." className="w-full bg-white/5 border border-white/10 rounded-[32px] py-5 px-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none leading-relaxed" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-white/5 backdrop-blur-xl p-10 rounded-[48px] border border-white/10 shadow-2xl h-full flex flex-col">
                  <div className="flex items-center justify-between mb-8">
                    <label className="text-sm font-black uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                      <Users size={18} className="text-indigo-500" /> ភ្ជាប់ជាមួយមិត្តភក្តិ
                    </label>
                    <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-full border border-indigo-500/20">
                      បានជ្រើសរើស {selectedFriends.length} នាក់
                    </span>
                  </div>
                  <div className="space-y-4 mb-8">
                    <div className="relative group/search">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/search:text-indigo-500 transition-colors" size={16} />
                      <input type="text" placeholder="ស្វែងរកតាមឈ្មោះ..." className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value={tagSearch} onChange={(e) => setTagSearch(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2 flex-1 overflow-y-auto pr-2 scrollbar-hide border-t border-white/5 pt-6">
                    {filteredFriends.map((friend: any) => (
                      <button key={friend.id} type="button" onClick={() => toggleFriend(friend.id)} className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all border ${selectedFriends.includes(friend.id) ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl' : 'bg-white/5 border-white/5 text-zinc-400 hover:bg-white/10'}`}>
                        <div className="flex items-center gap-4">
                          <img src={friend.avatar_url || `https://i.pravatar.cc/100?u=${friend.id}`} className="w-10 h-10 rounded-xl object-cover border border-white/10 shadow-lg" alt="" />
                          <div className="text-left">
                            <p className="font-black text-sm">{friend.name}</p>
                            <p className={`text-[10px] font-black uppercase tracking-widest ${selectedFriends.includes(friend.id) ? 'text-indigo-200' : 'text-zinc-500'}`}>{friend.circle}</p>
                          </div>
                        </div>
                        {selectedFriends.includes(friend.id) && <Check size={16} strokeWidth={3} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-6">
              <button type="button" onClick={() => router.back()} className="flex-1 py-5 bg-white/5 text-zinc-400 rounded-[24px] font-black text-lg hover:bg-white/10 transition-all border border-white/10">
                បោះបង់
              </button>
              <button disabled={loading} type="submit" className="flex-[2] bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
                {loading ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> រក្សាទុកការចងចាំ</>}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function PublicNewMemoryPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-screen bg-[#030712]"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>}>
      <NewMemoryForm />
    </Suspense>
  );
}
