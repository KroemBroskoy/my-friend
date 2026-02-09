'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Loader2, X, Check, Image as ImageIcon, Users, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function JokesAdminPage() {
  const [jokes, setJokes] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJoke, setEditingJoke] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // Image States
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState('');

  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const { data: jokesData } = await supabase.from('jokes').select('*').order('created_at', { ascending: false });
      const { data: friendsData } = await supabase.from('friends').select('*').order('name');
      setJokes(jokesData || []);
      setFriends(friendsData || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setNewImageFiles(prev => [...prev, ...files]);
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setNewImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    setNewImageFiles(prev => prev.filter((_, i) => i !== index));
    setNewImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const toggleFriend = (id: string) => {
    setSelectedFriends(prev => 
      prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const finalUrls = [...existingImages];

      // 1. Upload new images
      for (const file of newImageFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('memories').upload(fileName, file);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('memories').getPublicUrl(fileName);
        finalUrls.push(urlData.publicUrl);
      }

      if (finalUrls.length === 0) throw new Error('សូមបញ្ចូលរូបភាពយ៉ាងហោចណាស់មួយសន្លឹក!');

      let jokeId = editingJoke?.id;

      if (editingJoke) {
        const { error } = await supabase
          .from('jokes')
          .update({ 
            title, 
            description, 
            image_url: finalUrls[0], 
            gallery_images: finalUrls 
          })
          .eq('id', editingJoke.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('jokes')
          .insert([{ 
            title, 
            description, 
            image_url: finalUrls[0], 
            gallery_images: finalUrls 
          }])
          .select()
          .single();
        if (error) throw error;
        jokeId = data.id;
      }

      // 2. Update Tags
      await supabase.from('joke_participants').delete().eq('joke_id', jokeId);
      if (selectedFriends.length > 0) {
        const participants = selectedFriends.map(friendId => ({
          joke_id: jokeId,
          friend_id: friendId
        }));
        await supabase.from('joke_participants').insert(participants);
      }

      setIsModalOpen(false);
      fetchData();
      resetForm();
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingJoke(null);
    setTitle('');
    setDescription('');
    setExistingImages([]);
    setNewImageFiles([]);
    setNewImagePreviews([]);
    setSelectedFriends([]);
  };

  const openEditModal = async (joke: any) => {
    setEditingJoke(joke);
    setTitle(joke.title);
    setDescription(joke.description || '');
    setExistingImages(joke.gallery_images || [joke.image_url]);
    
    const { data } = await supabase.from('joke_participants').select('friend_id').eq('joke_id', joke.id);
    setSelectedFriends(data?.map((p: any) => p.friend_id) || []);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('តើអ្នកប្រាកដថាចង់លុបរូបកំប្លែងនេះមែនទេ?')) return;
    await supabase.from('jokes').delete().eq('id', id);
    fetchData();
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2 leading-tight">គ្រប់គ្រងរូបកំប្លែង</h1>
        </div>
        <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 cursor-pointer pointer-events-auto">
          <Plus size={20} /> បន្ថែមរូបកំប្លែង
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin text-indigo-600" size={40} /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {jokes.map((joke: any) => (
            <div key={joke.id} className="bg-white/5 backdrop-blur-xl rounded-[32px] border border-white/10 overflow-hidden group relative">
              <img src={joke.image_url} className="w-full aspect-square object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-6 flex flex-col justify-end">
                <h3 className="text-white font-black text-lg mb-1">{joke.title}</h3>
                <div className="flex gap-2 absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => openEditModal(joke)} className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(joke.id)} className="p-2 bg-rose-600 text-white rounded-xl shadow-lg hover:bg-rose-700"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-4xl bg-[#050505] border border-white/10 rounded-[40px] shadow-2xl overflow-hidden p-8 z-[210] max-h-[90vh] overflow-y-auto scrollbar-hide">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-white tracking-tighter">{editingJoke ? 'កែសម្រួលរូបកំប្លែង' : 'បន្ថែមរូបកំប្លែង'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl text-zinc-500 transition-colors cursor-pointer"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="space-y-4">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500">វិចិត្រសាលរូបភាព</label>
                  <div className="grid grid-cols-3 gap-4">
                    {/* Existing Images */}
                    {existingImages.map((url, index) => (
                      <div key={`existing-${index}`} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                        <img src={url} className="w-full h-full object-cover" alt="" />
                        <button type="button" onClick={() => removeExistingImage(index)} className="absolute top-2 right-2 p-1 bg-rose-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                        {index === 0 && <div className="absolute bottom-2 left-2 bg-indigo-600 text-white text-[8px] font-black px-2 py-1 rounded-md">ចម្បង</div>}
                      </div>
                    ))}
                    {/* New Previews */}
                    {newImagePreviews.map((preview, index) => (
                      <div key={`new-${index}`} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                        <img src={preview} className="w-full h-full object-cover" alt="" />
                        <button type="button" onClick={() => removeNewImage(index)} className="absolute top-2 right-2 p-1 bg-rose-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                        {existingImages.length === 0 && index === 0 && <div className="absolute bottom-2 left-2 bg-indigo-600 text-white text-[8px] font-black px-2 py-1 rounded-md">ចម្បង</div>}
                      </div>
                    ))}
                    <label className="aspect-square rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                      <Plus size={24} className="text-zinc-500" />
                      <input type="file" className="hidden" accept="image/*" multiple onChange={handleImagesChange} />
                    </label>
                  </div>
                </div>
                <input required type="text" placeholder="ចំណងជើង" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white outline-none focus:ring-2 focus:ring-indigo-500" value={title} onChange={e => setTitle(e.target.value)} />
                <textarea rows={4} placeholder="ការពិពណ៌នា" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white outline-none focus:ring-2 focus:ring-indigo-500 resize-none" value={description} onChange={e => setDescription(e.target.value)} />
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2"><Users size={16} /> ភ្ជាប់ជាមួយមិត្តភក្តិ</label>
                  <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md">បានជ្រើសរើស {selectedFriends.length}</span>
                </div>
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                  <input type="text" placeholder="ស្វែងរកមិត្តភក្តិ..." className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white outline-none" value={tagSearch} onChange={e => setTagSearch(e.target.value)} />
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                  {friends.filter((f: any) => f.name.toLowerCase().includes(tagSearch.toLowerCase())).map((friend: any) => (
                    <button key={friend.id} type="button" onClick={() => toggleFriend(friend.id)} className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${selectedFriends.includes(friend.id) ? 'bg-indigo-600 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}>
                      <div className="flex items-center gap-3">
                        <img src={friend.avatar_url} className="w-8 h-8 rounded-full object-cover" alt="" />
                        <span className="font-bold text-sm">{friend.name}</span>
                      </div>
                      {selectedFriends.includes(friend.id) && <Check size={14} />}
                    </button>
                  ))}
                </div>
                <button disabled={submitting} type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50">
                  {submitting ? <Loader2 className="animate-spin" size={24} /> : <><Check size={24} /> រក្សាទុក</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
