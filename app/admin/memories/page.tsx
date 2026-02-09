'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Loader2,
  Calendar,
  MapPin,
  Users,
  Image as ImageIcon,
  ExternalLink,
  X,
  Clock
} from 'lucide-react';
import Link from 'next/link';

export default function MemoriesManagementPage() {
  const [memories, setMemories] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('ទាំងអស់');
  const [selectedFriendId, setSelectedFriendId] = useState('ទាំងអស់');
  
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const { data: memData, error: memError } = await supabase
        .from('memories')
        .select(`
          *,
          memory_participants (
            friend_id
          )
        `)
        .order('date', { ascending: false });

      if (memError) throw memError;
      setMemories(memData || []);

      const { data: friendsData } = await supabase.from('friends').select('id, name').order('name');
      if (friendsData) setFriends(friendsData);

    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function deleteMemory(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('តើអ្នកប្រាកដថាចង់លុបការចងចាំនេះមែនទេ?')) return;

    try {
      const { error } = await supabase.from('memories').delete().eq('id', id);
      if (error) throw error;
      setMemories(prev => prev.filter(m => m.id !== id));
    } catch (err: any) {
      alert('កំហុសក្នុងការលុប៖ ' + err.message);
    }
  }

  const years = ['ទាំងអស់', ...new Set(memories.map(m => new Date(m.date).getFullYear().toString()))].sort((a, b) => b.localeCompare(a));

  const filteredMemories = memories.filter((m: any) => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (m.location && m.location.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesYear = selectedYear === 'ទាំងអស់' || new Date(m.date).getFullYear().toString() === selectedYear;
    
    const matchesFriend = selectedFriendId === 'ទាំងអស់' || 
                         m.memory_participants?.some((p: any) => p.friend_id === selectedFriendId);

    return matchesSearch && matchesYear && matchesFriend;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedYear('ទាំងអស់');
    setSelectedFriendId('ទាំងអស់');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight dark:text-white mb-2">ការគ្រប់គ្រងការចងចាំ</h1>
        </div>
        <Link 
          href="/admin/memories/new"
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20"
        >
          <Plus size={20} /> បន្ថែមការចងចាំ
        </Link>
      </div>

      {/* Search & Stats */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input 
            type="text" 
            placeholder="ស្វែងរកការចងចាំ..."
            className="w-full bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all dark:text-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {(searchQuery !== '' || selectedYear !== 'ទាំងអស់' || selectedFriendId !== 'ទាំងអស់') && (
          <button 
            onClick={clearFilters}
            className="bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all"
          >
            <X size={18} /> សម្អាត
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="hidden lg:block w-64 space-y-8">
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 mb-4 flex items-center gap-2">
              <Clock size={14} /> កាលបរិច្ឆេទ
            </h4>
            <div className="space-y-1">
              {years.map(year => (
                <button 
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`block w-full text-left px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    selectedYear === year 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                      : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {year === 'ទាំងអស់' ? 'គ្រប់ពេល' : year}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 mb-4 flex items-center gap-2">
              <Users size={14} /> ជាមួយមិត្តភក្តិ
            </h4>
            <select 
              value={selectedFriendId}
              onChange={(e) => setSelectedFriendId(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg py-2 px-3 text-sm font-bold text-zinc-500 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            >
              <option value="ទាំងអស់">អ្នករាល់គ្នា</option>
              {friends.map((f: any) => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
        </aside>

        {/* Main Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="p-20 flex flex-col items-center justify-center">
              <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
              <p className="text-zinc-500 font-bold">កំពុងផ្ទុក...</p>
            </div>
          ) : filteredMemories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredMemories.map((memory: any) => (
                <div key={memory.id} className="relative group">
                  <Link 
                    href={`/memories/${memory.id}`}
                    className="block bg-white dark:bg-zinc-900 rounded-[32px] border border-zinc-100 dark:border-zinc-800 overflow-hidden shadow-sm transition-all duration-500 hover:shadow-xl"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={memory.main_image_url} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        alt="" 
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ExternalLink size={24} className="text-white" />
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-zinc-400 text-[10px] font-black uppercase tracking-widest mb-2">
                        <Calendar size={12} />
                        {new Date(memory.date).toLocaleDateString('km-KH')}
                      </div>
                      <h3 className="font-bold text-lg dark:text-white mb-4 line-clamp-1 group-hover:text-indigo-600 transition-colors">{memory.title}</h3>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-zinc-50 dark:border-zinc-800">
                        <div className="flex items-center gap-1 text-zinc-500 text-xs">
                          <MapPin size={14} /> {memory.location || 'មិនមាន'}
                        </div>
                        <div className="flex items-center gap-1 text-indigo-600 text-xs font-bold">
                          <Users size={14} /> {memory.memory_participants?.length || 0} នាក់
                        </div>
                      </div>
                    </div>
                  </Link>

                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <Link 
                      href={`/admin/memories/edit/${memory.id}`}
                      className="p-2 bg-white/90 dark:bg-zinc-800/90 backdrop-blur-md text-blue-600 rounded-full shadow-lg hover:bg-white dark:hover:bg-zinc-700 transition-colors"
                    >
                      <Edit2 size={16} />
                    </Link>
                    <button 
                      onClick={(e) => deleteMemory(memory.id, e)}
                      className="p-2 bg-white/90 dark:bg-zinc-800/90 backdrop-blur-md text-rose-600 rounded-full shadow-lg hover:bg-white dark:hover:bg-zinc-700 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-20 text-center bg-white dark:bg-zinc-900 rounded-[40px] border border-dashed border-zinc-200 dark:border-zinc-800">
              <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <ImageIcon className="text-zinc-400" size={32} />
              </div>
              <h3 className="text-xl font-black dark:text-white mb-2">រកមិនឃើញការចងចាំទេ</h3>
              <p className="text-zinc-500 max-w-xs mx-auto mb-8">បន្ថែមការចងចាំដំបូងរបស់អ្នកដើម្បីមើលវានៅទីនេះ។</p>
              <Link 
                href="/admin/memories/new"
                className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
              >
                <Plus size={20} /> បន្ថែមការចងចាំ
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
