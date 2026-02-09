'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { 
  Mail, 
  Loader2, 
  ArrowRight, 
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) throw resetError;
      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden relative font-sans p-4 lg:p-8">
      
      {/* Background is handled by layout.tsx */}

      <div className="relative z-10 w-full max-w-[440px] flex flex-col items-center justify-center">
        
        <div className="w-full animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="relative group">
            {/* Animated Glow Behind Card */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[50px] blur opacity-10 group-hover:opacity-25 transition duration-1000"></div>
            
            <div className="relative bg-[#050505]/60 backdrop-blur-3xl border border-white/10 p-8 lg:p-12 rounded-[48px] shadow-2xl overflow-hidden">
              {/* Inner Gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-transparent to-purple-600/10"></div>
              
              <div className="relative z-10 mb-10 text-center">
                <h1 className="text-3xl font-black tracking-tighter text-white mb-3 leading-tight">
                  ភ្លេច <span className="text-indigo-500">ពាក្យសម្ងាត់?</span>
                </h1>
                <p className="text-zinc-400 font-medium text-sm leading-relaxed">
                  បញ្ចូលអ៊ីមែលរបស់អ្នកដើម្បីទទួលបានតំណភ្ជាប់សម្រាប់កំណត់ពាក្យសម្ងាត់ឡើងវិញ។
                </p>
              </div>

              {success ? (
                <div className="relative z-10 py-8 text-center animate-in fade-in zoom-in duration-500">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
                    <CheckCircle2 className="text-emerald-500" size={40} />
                  </div>
                  <h4 className="text-xl font-black text-white mb-2">ពិនិត្យអ៊ីមែលរបស់អ្នក!</h4>
                  <p className="text-zinc-500 text-sm mb-8 leading-relaxed">យើងបានផ្ញើតំណភ្ជាប់សម្រាប់កំណត់ពាក្យសម្ងាត់ឡើងវិញទៅកាន់ <br/><span className="text-indigo-400 font-bold">{email}</span></p>
                  <Link href="/login" className="inline-flex items-center gap-2 bg-white text-black px-8 py-3 rounded-2xl font-black text-sm hover:bg-indigo-600 hover:text-white transition-all shadow-xl">
                    ត្រឡប់ទៅការចូលប្រើ <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleResetRequest} className="relative z-10 space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-black uppercase tracking-[0.1em] text-zinc-400 block text-left px-1">អាសយដ្ឋានអ៊ីមែល</label>
                    <div className="relative group/input">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={18} />
                      <input 
                        required
                        type="email" 
                        placeholder="you@example.com"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-white placeholder:text-zinc-600 hover:bg-white/[0.07]"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-xs font-bold flex items-center justify-center gap-3 animate-in fade-in zoom-in duration-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></div>
                      {error}
                    </div>
                  )}

                  <button 
                    disabled={loading}
                    type="submit"
                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 group/btn"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={24} />
                    ) : (
                      <>
                        ផ្ញើតំណភ្ជាប់ <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              )}

              <div className="relative z-10 mt-12 pt-8 border-t border-white/5 flex flex-col items-center gap-4">
                <Link href="/login" className="flex items-center gap-2 text-zinc-600 text-xs font-bold hover:text-indigo-400 transition-colors">
                  <ArrowRight size={14} className="rotate-180" /> ត្រឡប់ទៅការចូលប្រើ
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
