'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  ExternalLink, 
  Loader2,
  Heart,
  Users,
  Check
} from 'lucide-react';
import Link from 'next/link';

export default function FriendsManagementPage() {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const { data: friendsData } = await supabase
        .from('friends')
        .select('*')
        .order('created_at', { ascending: false });
      
      setFriends(friendsData || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function deleteFriend(id: string) {
    if (!confirm('តើអ្នកប្រាកដថាចង់លុបមិត្តភក្តិនេះចេញពីបញ្ជីមែនទេ?')) return;

    try {
      const { error } = await supabase.from('friends').delete().eq('id', id);
      if (error) throw error;
      setFriends(friends.filter((f: any) => f.id !== id));
    } catch (err: any) {
      alert('កំហុសក្នុងការលុប៖ ' + err.message);
    }
  }

  const filteredFriends = friends.filter((f: any) => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (f.nickname && f.nickname.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2 leading-tight">ការគ្រប់គ្រងមិត្តភក្តិ</h1>
        </div>
        <Link 
          href="/admin/friends/new"
          className="bg-white text-black px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-indigo-600 hover:text-white transition-all shadow-2xl hover:scale-105 active:scale-95"
        >
          <Plus size={22} /> បន្ថែមមិត្តភក្តិថ្មី
        </Link>
      </div>

      {/* Search & Stats */}
      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-[32px] border border-white/10 flex flex-col md:flex-row gap-8 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
          <input 
            type="text" 
            placeholder="ស្វែងរកមិត្តភក្តិ..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:ring-2 focus:ring-indigo-500 transition-all text-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-10 px-6">
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2 text-indigo-400">
              <Users size={20} />
              <span className="text-xs font-black uppercase tracking-widest">សរុប</span>
            </div>
            <p className="text-3xl font-black text-white tracking-tighter">{friends.length}</p>
          </div>
          <div className="w-px h-12 bg-white/10"></div>
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2 text-rose-400">
              <Heart size={20} />
              <span className="text-xs font-black uppercase tracking-widest">ពិសេស</span>
            </div>
            <p className="text-3xl font-black text-white tracking-tighter">{friends.filter((f: any) => f.is_featured).length}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/5 backdrop-blur-xl rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
        {loading ? (
          <div className="p-32 flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
            <p className="text-zinc-500 font-black uppercase tracking-widest text-xs">កំពុងទាញយកទិន្នន័យ...</p>
          </div>
        ) : filteredFriends.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="p-8 text-base font-black uppercase tracking-[0.1em] text-zinc-300">មិត្តភក្តិ</th>
                  <th className="p-8 text-base font-black uppercase tracking-[0.1em] text-zinc-300">ភាពជិតស្និទ្ធ</th>
                  <th className="p-8 text-base font-black uppercase tracking-[0.1em] text-zinc-300 text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredFriends.map((friend: any) => (
                  <tr key={friend.id} className="hover:bg-white/5 transition-all group">
                    <td className="p-8">
                      <div className="flex items-center gap-5">
                        <div className="relative">
                          <img 
                            src={friend.avatar_url || `https://i.pravatar.cc/150?u=${friend.id}`} 
                            className="w-16 h-16 rounded-2xl object-cover border-2 border-white/10 shadow-xl"
                            alt="" 
                          />
                          {friend.is_featured && (
                            <div className="absolute -top-2 -right-2 bg-indigo-600 text-white p-1.5 rounded-lg shadow-lg">
                              <Check size={12} strokeWidth={4} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-black text-lg text-white group-hover:text-indigo-400 transition-colors">{friend.name}</p>
                          <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mt-1">{friend.nickname || 'គ្មានឈ្មោះហៅក្រៅ'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-8">
                      <div className="flex items-center gap-1.5">
                        {[...Array(5)].map((_, i) => (
                          <Heart 
                            key={i} 
                            size={16} 
                            className={i < friend.closeness_level ? 'text-rose-500 fill-rose-500' : 'text-zinc-800'} 
                          />
                        ))}
                      </div>
                    </td>
                    <td className="p-8 text-right">
                      <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                        <Link 
                          href={`/directory/${friend.id}`}
                          className="p-3 bg-white/5 rounded-xl text-zinc-500 hover:text-white hover:bg-indigo-600 transition-all"
                          title="មើលព័ត៌មានលម្អិត"
                        >
                          <ExternalLink size={20} />
                        </Link>
                        <Link 
                          href={`/admin/friends/edit/${friend.id}`}
                          className="p-3 bg-white/5 rounded-xl text-zinc-500 hover:text-white hover:bg-blue-600 transition-all"
                          title="កែសម្រួល"
                        >
                          <Edit2 size={20} />
                        </Link>
                        <button 
                          onClick={() => deleteFriend(friend.id)}
                          className="p-3 bg-white/5 rounded-xl text-zinc-500 hover:text-white hover:bg-rose-600 transition-all"
                          title="លុប"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-32 text-center">
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8">
              <Users className="text-zinc-700" size={40} />
            </div>
            <h3 className="text-2xl font-black text-white mb-3">មិនទាន់មានមិត្តភក្តិនៅឡើយទេ</h3>
            <p className="text-zinc-500 max-w-xs mx-auto mb-10">ចាប់ផ្តើមបង្កើតបណ្ដុំឌីជីថលរបស់អ្នកដោយបន្ថែមមិត្តភក្តិដំបូង។</p>
            <Link 
              href="/admin/friends/new"
              className="inline-flex items-center gap-3 bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20"
            >
              <Plus size={22} /> បន្ថែមមិត្តភក្តិ
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
