'use client';

import React, { useState } from 'react';
import { X, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface MessageModalProps {
  friend: {
    id: string;
    name: string;
    avatar_url?: string;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function MessageModal({ friend, isOpen, onClose }: MessageModalProps) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const supabase = createClient();

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return alert('សូមចូលប្រើដើម្បីផ្ញើសារ!');

      const { error } = await supabase
        .from('messages')
        .insert([
          {
            sender_id: user.id,
            receiver_id: friend.id,
            content: message
          }
        ]);

      if (error) throw error;

      setSent(true);
      setTimeout(() => {
        onClose();
        setSent(false);
        setMessage('');
      }, 2000);
    } catch (err: any) {
      alert('កំហុសក្នុងការផ្ញើសារ៖ ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#050505]/80 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
      
      <div className="relative w-full max-w-lg bg-zinc-900 border border-white/10 rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <img src={friend.avatar_url || `https://i.pravatar.cc/100?u=${friend.id}`} className="w-12 h-12 rounded-2xl object-cover border border-white/10" alt="" />
              <div>
                <h3 className="text-xl font-black text-white tracking-tight">ផ្ញើសារទៅកាន់</h3>
                <p className="text-indigo-500 font-bold">{friend.name}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl text-zinc-500 transition-colors">
              <X size={24} />
            </button>
          </div>

          {sent ? (
            <div className="py-12 text-center animate-in fade-in zoom-in duration-500">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="text-emerald-500" size={40} />
              </div>
              <h4 className="text-2xl font-black text-white mb-2">បានផ្ញើរួចរាល់!</h4>
              <p className="text-zinc-500">សាររបស់អ្នកត្រូវបានផ្ញើទៅកាន់ {friend.name}។</p>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="space-y-6">
              <textarea 
                autoFocus
                rows={5}
                placeholder="សរសេរសាររបស់អ្នកនៅទីនេះ..."
                className="w-full bg-white/5 border border-white/10 rounded-[24px] p-6 text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button 
                disabled={loading || !message.trim()}
                type="submit"
                className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" size={24} /> : <><Send size={24} /> ផ្ញើសារ</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
