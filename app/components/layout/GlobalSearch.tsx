'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, Users, Image as ImageIcon, Command, Loader2, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ friends: any[], memories: any[] }>({ friends: [], memories: [] });
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  // Handle Keyboard Shortcut (Cmd+K or Ctrl+K)
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // Search Logic
  const performSearch = useCallback(async (searchTerm: string) => {
    if (searchTerm.length < 2) {
      setResults({ friends: [], memories: [] });
      return;
    }

    setLoading(true);
    try {
      // Search Friends
      const { data: friends } = await supabase
        .from('friends')
        .select('id, name, nickname, avatar_url')
        .or(`name.ilike.%${searchTerm}%,nickname.ilike.%${searchTerm}%`)
        .limit(5);

      // Search Memories
      const { data: memories } = await supabase
        .from('memories')
        .select('id, title, main_image_url, date')
        .ilike('title', `%${searchTerm}%`)
        .limit(5);

      setResults({
        friends: friends || [],
        memories: memories || []
      });
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) performSearch(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, performSearch]);

  if (!isOpen) return (
    <button 
      onClick={() => setIsOpen(true)}
      className="hidden lg:flex items-center gap-4 bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-zinc-300 hover:bg-white/10 hover:border-indigo-500/50 transition-all group shadow-xl"
    >
      <Search size={20} className="group-hover:text-indigo-500 transition-colors" />
      <span className="text-base font-bold">ស្វែងរក...</span>
      <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-lg border border-white/10 text-[10px] font-black text-zinc-400">
        <Command size={12} /> K
      </div>
    </button>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-[#050505]/80 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => setIsOpen(false)}
      />

      {/* Search Modal */}
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-white/10 rounded-[32px] shadow-2xl overflow-hidden animate-in slide-in-from-top-4 duration-300">
        {/* Input Area */}
        <div className="p-8 border-b border-white/5 flex items-center gap-6">
          <Search className="text-indigo-500" size={28} />
          <input 
            autoFocus
            type="text" 
            placeholder="ស្វែងរកមិត្តភក្តិ ឬការចងចាំ..."
            className="flex-1 bg-transparent border-none outline-none text-white text-xl font-bold placeholder:text-zinc-600"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {loading ? (
            <Loader2 className="animate-spin text-zinc-500" size={24} />
          ) : (
            <button onClick={() => setIsOpen(false)} className="p-3 hover:bg-white/5 rounded-2xl text-zinc-500 transition-colors">
              <X size={24} />
            </button>
          )}
        </div>

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-4 scrollbar-hide">
          {!query && (
            <div className="p-16 text-center">
              <div className="w-20 h-20 bg-white/5 rounded-[32px] flex items-center justify-center mx-auto mb-6">
                <Command className="text-zinc-600" size={40} />
              </div>
              <p className="text-zinc-500 font-bold text-lg">វាយបញ្ចូលដើម្បីស្វែងរកអ្វីមួយ...</p>
            </div>
          )}

          {query && results.friends.length === 0 && results.memories.length === 0 && !loading && (
            <div className="p-16 text-center">
              <p className="text-zinc-500 font-bold text-lg">រកមិនឃើញលទ្ធផលសម្រាប់ "{query}" ទេ</p>
            </div>
          )}

          {/* Friends Results */}
          {results.friends.length > 0 && (
            <div className="mb-6">
              <h4 className="px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-2 mb-2">
                <Users size={14} /> មិត្តភក្តិ
              </h4>
              <div className="space-y-2">
                {results.friends.map((friend) => (
                  <Link 
                    key={friend.id}
                    href={`/directory/${friend.id}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between p-5 hover:bg-white/5 rounded-3xl transition-all group"
                  >
                    <div className="flex items-center gap-5">
                      <img src={friend.avatar_url || `https://i.pravatar.cc/100?u=${friend.id}`} className="w-12 h-12 rounded-2xl object-cover border border-white/10 shadow-lg" alt="" />
                      <div>
                        <p className="font-black text-white text-lg group-hover:text-indigo-400 transition-colors">{friend.name}</p>
                        <p className="text-sm text-zinc-500 font-medium">{friend.nickname || 'គ្មានឈ្មោះហៅក្រៅ'}</p>
                      </div>
                    </div>
                    <ArrowRight size={20} className="text-zinc-700 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Memories Results */}
          {results.memories.length > 0 && (
            <div>
              <h4 className="px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-2 mb-2">
                <ImageIcon size={14} /> ការចងចាំ
              </h4>
              <div className="space-y-2">
                {results.memories.map((memory) => (
                  <Link 
                    key={memory.id}
                    href={`/memories/${memory.id}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between p-5 hover:bg-white/5 rounded-3xl transition-all group"
                  >
                    <div className="flex items-center gap-5">
                      <img src={memory.main_image_url} className="w-16 h-12 rounded-2xl object-cover border border-white/10 shadow-lg" alt="" />
                      <div>
                        <p className="font-black text-white text-lg group-hover:text-indigo-400 transition-colors">{memory.title}</p>
                        <p className="text-sm text-zinc-500 font-medium">{new Date(memory.date).toLocaleDateString('km-KH')}</p>
                      </div>
                    </div>
                    <ArrowRight size={20} className="text-zinc-700 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-black/20 border-t border-white/5 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-600">
          <div className="flex gap-6">
            <span className="flex items-center gap-2"><span className="bg-zinc-800 px-2 py-1 rounded text-zinc-400">ESC</span> ដើម្បីបិទ</span>
            <span className="flex items-center gap-2"><span className="bg-zinc-800 px-2 py-1 rounded text-zinc-400">ENTER</span> ដើម្បីជ្រើសរើស</span>
          </div>
          <div className="flex items-center gap-2">
            <Users size={12} /> មិត្តភក្តិខ្ញុំ
          </div>
        </div>
      </div>
    </div>
  );
}
