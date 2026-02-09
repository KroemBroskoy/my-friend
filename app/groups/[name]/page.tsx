'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Navbar from '../../components/layout/Navbar';
import FriendCard from '../../components/directory/FriendCard';
import { Loader2, ArrowLeft, Users, Layers } from 'lucide-react';
import Link from 'next/link';

export default function GroupDetailPage() {
  const { name } = useParams();
  const decodedName = decodeURIComponent(name as string);
  const router = useRouter();
  const [friends, setFriends] = useState([]);
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchGroupData() {
      try {
        // 1. Fetch Group Info
        const { data: groupData } = await supabase
          .from('groups')
          .select('*')
          .eq('name', decodedName)
          .single();
        
        setGroup(groupData);

        // 2. Fetch Friends in this group
        const { data: friendsData, error } = await supabase
          .from('friends')
          .select('*')
          .eq('circle', decodedName)
          .order('name');

        if (error) throw error;
        setFriends(friendsData || []);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchGroupData();
  }, [decodedName]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-zinc-500 hover:text-white font-bold mb-12 transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            ត្រឡប់ក្រោយ
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-2xl animate-in zoom-in duration-700" style={{ backgroundColor: group?.color_code || '#6366f1' }}>
                <Users size={40} />
              </div>
              <div>
                <h1 className="text-5xl lg:text-7xl font-black tracking-tighter text-white mb-2">
                  ក្រុម <span style={{ color: group?.color_code || '#6366f1' }}>{decodedName}</span>
                </h1>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: group?.color_code || '#6366f1' }}></div>
                  <p className="text-zinc-500 font-black uppercase tracking-widest text-xs">{friends.length} សមាជិក</p>
                </div>
              </div>
            </div>
          </div>

          {friends.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              {friends.map((friend: any) => (
                <FriendCard key={friend.id} friend={friend} />
              ))}
            </div>
          ) : (
            <div className="text-center py-32 bg-white/5 backdrop-blur-xl rounded-[40px] border border-dashed border-white/10">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8">
                <Layers className="text-zinc-700" size={40} />
              </div>
              <h3 className="text-2xl font-black text-white mb-3">មិនទាន់មានសមាជិកទេ</h3>
              <p className="text-zinc-500 max-w-xs mx-auto">មិនទាន់មានមិត្តភក្តិណាម្នាក់ត្រូវបានបន្ថែមទៅក្នុងក្រុម "{decodedName}" នៅឡើយទេ។</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
