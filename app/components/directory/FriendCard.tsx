'use client';

import React, { useState, useEffect } from 'react';
import { MapPin, Heart, MessageCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import MessageModal from './MessageModal';

interface FriendCardProps {
  friend: {
    id: string;
    name: string;
    nickname?: string;
    avatar_url?: string;
    location?: string;
    closeness_level: number;
    bio?: string;
  };
}

export default function FriendCard({ friend }: FriendCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function checkFavorite() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('favorites')
          .select('id')
          .eq('user_id', user.id)
          .eq('friend_id', friend.id);
        
        if (!error && data && data.length > 0) {
          setIsFavorite(true);
        }
      }
    }
    checkFavorite();
  }, [friend.id]);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return alert('សូមចូលប្រើដើម្បីរក្សាទុកមិត្តភក្តិ!');

    if (isFavorite) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('friend_id', friend.id);
      setIsFavorite(false);
    } else {
      await supabase.from('favorites').insert([{ user_id: user.id, friend_id: friend.id }]);
      setIsFavorite(true);
    }
  };

  const openMessageModal = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMessageModalOpen(true);
  };

  return (
    <>
      <Link 
        href={`/directory/${friend.id}`}
        className="group block bg-white/5 backdrop-blur-xl rounded-[32px] overflow-hidden border border-white/10 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
      >
        <div className="relative aspect-square overflow-hidden flex items-center justify-center">
          {/* Rotating Frame */}
          <div className="absolute w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_90deg,#6366f1_180deg,#a855f7_270deg,#ec4899_360deg)] animate-rotate opacity-40 group-hover:opacity-100 transition-opacity"></div>
          
          {/* Image Container */}
          <div className="relative w-[calc(100%-6px)] h-[calc(100%-6px)] rounded-[29px] overflow-hidden bg-[#030712] z-10">
            <img 
              src={friend.avatar_url || `https://i.pravatar.cc/400?u=${friend.id}`} 
              alt={friend.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          </div>
          
          <div className="absolute inset-0 bg-indigo-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
            <div className="bg-white text-indigo-600 p-4 rounded-full shadow-xl translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
              <ArrowRight size={24} />
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <h3 className="text-2xl font-black text-white tracking-tighter group-hover:text-indigo-400 transition-colors leading-tight">
              {friend.name}
            </h3>
          </div>

          <p className="text-zinc-400 text-sm line-clamp-2 mb-6 min-h-[40px] leading-relaxed">
            {friend.bio || "មិត្តរួមថ្នាក់!"}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <div className="flex items-center gap-1 text-zinc-500 text-xs font-bold">
              <MapPin size={14} className="text-indigo-500" />
              {friend.location || "ផែនដី"}
            </div>
            <div className="flex gap-3">
              <button 
                onClick={toggleFavorite}
                className={`p-2 rounded-xl transition-all ${isFavorite ? 'bg-rose-500/10 text-rose-500' : 'text-zinc-500 hover:text-rose-500 hover:bg-white/5'}`}
              >
                <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
              </button>
              <button 
                onClick={openMessageModal}
                className="p-2 text-zinc-500 hover:text-indigo-500 hover:bg-white/5 rounded-xl transition-all"
              >
                <MessageCircle size={20} />
              </button>
            </div>
          </div>
        </div>
      </Link>

      <MessageModal 
        friend={friend} 
        isOpen={isMessageModalOpen} 
        onClose={() => setIsMessageModalOpen(false)} 
      />
    </>
  );
}
