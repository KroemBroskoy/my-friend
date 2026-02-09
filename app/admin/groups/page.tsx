'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Users, Trash2, Edit2, Loader2, X, CheckCircle2, Palette, UserPlus, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function GroupsAdminPage() {
  const [groups, setGroups] = useState<any[]>([]);
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Group Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<any>(null);
  const [groupName, setGroupName] = useState('');
  const [groupColor, setGroupColor] = useState('#6366f1');
  
  // Add User Modal States
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [targetGroup, setTargetGroup] = useState<any>(null);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  
  const [submitting, setSubloading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const { data: groupsData } = await supabase.from('groups').select('*').order('name');
      const { data: friendsData } = await supabase.from('friends').select('*');
      
      const groupsWithCounts = groupsData?.map((group: any) => ({
        ...group,
        count: friendsData?.filter((f: any) => f.circle === group.name).length || 0
      })) || [];

      setGroups(groupsWithCounts);
      setFriends(friendsData || []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }

  const openCreateModal = () => {
    setEditingGroup(null);
    setGroupName('');
    setGroupColor('#6366f1');
    setIsModalOpen(true);
  };

  const openEditModal = (e: React.MouseEvent, group: any) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingGroup(group);
    setGroupName(group.name);
    setGroupColor(group.color_code);
    setIsModalOpen(true);
  };

  const openAddUserModal = (e: React.MouseEvent, group: any) => {
    e.preventDefault();
    e.stopPropagation();
    setTargetGroup(group);
    setIsAddUserModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    setSubloading(true);
    try {
      if (editingGroup) {
        const { error } = await supabase
          .from('groups')
          .update({ name: groupName, color_code: groupColor })
          .eq('id', editingGroup.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('groups')
          .insert([{ name: groupName, color_code: groupColor }]);
        if (error) throw error;
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    } finally {
      setSubloading(false);
    }
  };

  const handleAddUserToGroup = async (friendId: string) => {
    setSubloading(true);
    try {
      const { error } = await supabase
        .from('friends')
        .update({ circle: targetGroup.name })
        .eq('id', friendId);

      if (error) throw error;
      fetchData();
      setIsAddUserModalOpen(false);
    } catch (err: any) {
      alert('កំហុសក្នុងការបន្ថែមសមាជិក៖ ' + err.message);
    } finally {
      setSubloading(false);
    }
  };

  const handleDeleteGroup = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('តើអ្នកប្រាកដថាចង់លុបក្រុមនេះមែនទេ?')) return;
    try {
      const { error } = await supabase.from('groups').delete().eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err: any) {
      alert('កំហុសក្នុងការលុបក្រុម៖ ' + err.message);
    }
  };

  const filteredFriends = friends.filter((f: any) => 
    f.circle !== targetGroup?.name && 
    f.name.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 relative z-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2 leading-tight">គ្រប់គ្រងក្រុម</h1>
        </div>
        <button 
          onClick={openCreateModal}
          className="relative z-20 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 cursor-pointer pointer-events-auto"
        >
          <Plus size={20} /> បង្កើតក្រុមថ្មី
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin text-indigo-600" size={40} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group: any) => (
            <Link 
              key={group.id} 
              href={`/groups/${encodeURIComponent(group.name)}`}
              className="bg-white/5 backdrop-blur-xl p-8 rounded-[32px] border border-white/10 shadow-sm group relative overflow-hidden block hover:scale-[1.02] transition-all duration-500"
            >
              <div className="absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" style={{ backgroundColor: group.color_code }}></div>
              
              <div className="relative z-20 flex items-start justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: group.color_code }}>
                  <Users size={28} />
                </div>
                <div className="flex gap-1">
                  <button onClick={(e) => openAddUserModal(e, group)} className="p-2 text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer pointer-events-auto" title="បន្ថែមសមាជិក"><UserPlus size={18} /></button>
                  <button onClick={(e) => openEditModal(e, group)} className="p-2 text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer pointer-events-auto" title="កែសម្រួល"><Edit2 size={18} /></button>
                  <button onClick={(e) => handleDeleteGroup(e, group.id)} className="p-2 text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer pointer-events-auto" title="លុប"><Trash2 size={18} /></button>
                </div>
              </div>

              <div className="relative z-20">
                <h3 className="text-2xl font-black text-white mb-1 tracking-tight">{group.name}</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-500 text-xs font-bold uppercase tracking-widest">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: group.color_code }}></div>
                    {group.color_code}
                  </div>
                  <span className="bg-white/5 px-3 py-1 rounded-full text-[10px] font-black text-zinc-400 uppercase tracking-widest border border-white/5">
                    {group.count} នាក់
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-md bg-[#050505] border border-white/10 rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 z-[210]">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black text-white tracking-tighter">{editingGroup ? 'កែសម្រួលក្រុម' : 'បង្កើតក្រុមថ្មី'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl text-zinc-500 transition-colors cursor-pointer"><X size={24} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ឈ្មោះក្រុម</label>
                  <input autoFocus required type="text" placeholder="ឧទាហរណ៍៖ វិទ្យាល័យ" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 transition-all text-white" value={groupName} onChange={(e) => setGroupName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1 flex items-center gap-2"><Palette size={14} /> ពណ៌សម្គាល់</label>
                  <div className="flex items-center gap-4">
                    <input type="color" className="w-16 h-16 rounded-2xl border-none bg-transparent cursor-pointer" value={groupColor} onChange={(e) => setGroupColor(e.target.value)} />
                    <input type="text" className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 transition-all text-white font-mono" value={groupColor} onChange={(e) => setGroupColor(e.target.value)} />
                  </div>
                </div>
                <button disabled={submitting} type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 cursor-pointer">
                  {submitting ? <Loader2 className="animate-spin" size={24} /> : <><CheckCircle2 size={24} /> {editingGroup ? 'រក្សាទុកការផ្លាស់ប្តូរ' : 'បង្កើតក្រុម'}</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setIsAddUserModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-[#050505] border border-white/10 rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 z-[210]">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-black text-white tracking-tighter">បន្ថែមសមាជិក</h3>
                  <p className="text-indigo-500 font-bold text-sm">ទៅកាន់ក្រុម៖ {targetGroup?.name}</p>
                </div>
                <button onClick={() => setIsAddUserModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl text-zinc-500 transition-colors cursor-pointer"><X size={24} /></button>
              </div>
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                <input type="text" placeholder="ស្វែងរកមិត្តភក្តិ..." className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 transition-all text-white" value={userSearchQuery} onChange={(e) => setUserSearchQuery(e.target.value)} />
              </div>
              <div className="max-h-[40vh] overflow-y-auto space-y-2 pr-2 scrollbar-hide">
                {filteredFriends.map((friend: any) => (
                  <button key={friend.id} onClick={() => handleAddUserToGroup(friend.id)} className="w-full flex items-center justify-between p-4 hover:bg-white/5 rounded-2xl transition-all group/item cursor-pointer">
                    <div className="flex items-center gap-4">
                      <img src={friend.avatar_url || `https://i.pravatar.cc/100?u=${friend.id}`} className="w-12 h-12 rounded-xl object-cover border border-white/10" alt="" />
                      <div className="text-left">
                        <p className="font-black text-white group-hover/item:text-indigo-400 transition-colors">{friend.name}</p>
                        <p className={`text-[10px] text-zinc-500 font-black uppercase tracking-widest`}>{friend.circle || 'គ្មានក្រុម'}</p>
                      </div>
                    </div>
                    <div className="w-8 h-8 bg-white/5 rounded-full flex items-center justify-center text-zinc-600 group-hover/item:bg-indigo-600 group-hover/item:text-white transition-all">
                      <Plus size={16} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
