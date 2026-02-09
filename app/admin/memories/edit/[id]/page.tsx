'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { 
  ArrowLeft, 
  Upload, 
  MapPin, 
  Calendar, 
  Save, 
  Loader2,
  X,
  Users,
  Check,
  Plus
} from 'lucide-react';
import Link from 'next/link';

export default function EditMemoryPage() {
  const router = useRouter();
  const { id } = useParams();
  const supabase = createClient();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [friends, setFriends] = useState([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: ''
  });

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch friends
        const { data: friendsData } = await supabase.from('friends').select('id, name').order('name');
        if (friendsData) setFriends(friendsData);

        // Fetch memory details
        const { data: memoryData, error } = await supabase
          .from('memories')
          .select(`
            *,
            memory_participants (
              friend_id
            )
          `)
          .eq('id', id)
          .single();

        if (error) throw error;

        setFormData({
          title: memoryData.title,
          description: memoryData.description || '',
          date: memoryData.date,
          location: memoryData.location || ''
        });

        setExistingImages(memoryData.gallery_images || [memoryData.main_image_url]);
        setSelectedFriends(memoryData.memory_participants.map((p: any) => p.friend_id));
      } catch (err) {
        console.error('Error fetching data:', err);
        alert('Error loading memory data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setImageFiles(prev => [...prev, ...files]);
      
      const newPreviews = files.map(file => URL.createObjectURL(file));
      setImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const removeNewImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index));
  };

  const toggleFriend = (friendId: string) => {
    setSelectedFriends(prev => 
      prev.includes(friendId) ? prev.filter(fid => fid !== friendId) : [...prev, friendId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (existingImages.length === 0 && imageFiles.length === 0) {
      return alert('Please keep at least one photo!');
    }
    setSaving(true);

    try {
      const uploadedUrls = [...existingImages];

      // 1. Upload New Images
      for (const file of imageFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('memories')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('memories').getPublicUrl(fileName);
        uploadedUrls.push(urlData.publicUrl);
      }

      // 2. Update Memory
      const { error: memoryError } = await supabase
        .from('memories')
        .update({ 
          ...formData, 
          main_image_url: uploadedUrls[0],
          gallery_images: uploadedUrls 
        })
        .eq('id', id);

      if (memoryError) throw memoryError;

      // 3. Update Participants (Delete old, insert new)
      await supabase.from('memory_participants').delete().eq('memory_id', id);
      
      if (selectedFriends.length > 0) {
        const participants = selectedFriends.map(friendId => ({
          memory_id: id,
          friend_id: friendId
        }));
        const { error: participantError } = await supabase
          .from('memory_participants')
          .insert(participants);
        
        if (participantError) throw participantError;
      }

      router.push('/admin/memories');
      router.refresh();
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex items-center gap-4 mb-10">
        <Link href="/admin/memories" className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
          <ArrowLeft size={24} className="dark:text-white" />
        </Link>
        <h1 className="text-3xl font-black tracking-tight dark:text-white">Edit Memory</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        
        {/* Gallery Section */}
        <div className="space-y-4">
          <label className="block text-sm font-black uppercase tracking-widest text-zinc-500">Memory Gallery</label>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {/* Existing Images */}
            {existingImages.map((url, index) => (
              <div key={`existing-${index}`} className="relative aspect-square rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 group">
                <img src={url} className="w-full h-full object-cover" alt="" />
                <button 
                  type="button" 
                  onClick={() => removeExistingImage(index)}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={14} />
                </button>
                {index === 0 && (
                  <div className="absolute bottom-2 left-2 bg-indigo-600 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md">
                    Main Cover
                  </div>
                )}
              </div>
            ))}
            
            {/* New Image Previews */}
            {imagePreviews.map((preview, index) => (
              <div key={`new-${index}`} className="relative aspect-square rounded-3xl overflow-hidden border border-indigo-200 dark:border-indigo-800 group">
                <img src={preview} className="w-full h-full object-cover" alt="" />
                <button 
                  type="button" 
                  onClick={() => removeNewImage(index)}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={14} />
                </button>
                <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-md">
                  New
                </div>
              </div>
            ))}

            <label className="aspect-square rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors group">
              <Plus size={24} className="text-zinc-400 group-hover:text-indigo-600 transition-colors" />
              <span className="text-[10px] font-bold text-zinc-400 mt-2">Add Photo</span>
              <input type="file" className="hidden" accept="image/*" multiple onChange={handleImagesChange} />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-6 bg-white dark:bg-zinc-900 p-8 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-sm">
              <div className="space-y-2">
                <label className="text-sm font-bold dark:text-white">Memory Title</label>
                <input required type="text" className="w-full bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold dark:text-white flex items-center gap-2"><Calendar size={16} className="text-indigo-500" /> Date</label>
                  <input type="date" className="w-full bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold dark:text-white flex items-center gap-2"><MapPin size={16} className="text-indigo-500" /> Location</label>
                  <input type="text" className="w-full bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold dark:text-white">The Story</label>
                <textarea rows={6} className="w-full bg-zinc-50 dark:bg-zinc-800 border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-[32px] border border-zinc-100 dark:border-zinc-800 shadow-sm h-full">
              <label className="text-sm font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2 mb-6">
                <Users size={16} className="text-indigo-500" /> Tag Friends
              </label>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
                {friends.map((friend: any) => (
                  <button 
                    key={friend.id} 
                    type="button" 
                    onClick={() => toggleFriend(friend.id)} 
                    className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                      selectedFriends.includes(friend.id) 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                        : 'bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <span className="font-bold text-sm">{friend.name}</span>
                    {selectedFriends.includes(friend.id) && <Check size={16} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Link href="/admin/memories" className="flex-1 py-5 bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 rounded-[24px] font-black text-center hover:bg-zinc-200 transition-all">
            Cancel
          </Link>
          <button 
            disabled={saving} 
            type="submit" 
            className="flex-[2] bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50"
          >
            {saving ? <Loader2 className="animate-spin" size={24} /> : <><Save size={24} /> Update Memory</>}
          </button>
        </div>
      </form>
    </div>
  );
}
