'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, XCircle, Loader2, Database, AlertTriangle, Info } from 'lucide-react';
import Link from 'next/link';

export default function TestConnection() {
  const [envStatus, setEnvStatus] = useState({
    url: false,
    key: false
  });
  const [dbStatus, setDbStatus] = useState<'loading' | 'success' | 'error' | 'idle'>('idle');
  const [message, setMessage] = useState('');
  const [details, setDetails] = useState('');

  useEffect(() => {
    // Check environment variables directly
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    setEnvStatus({
      url: !!url && url.startsWith('http'),
      key: !!key && key.length > 20
    });

    if (url && key) {
      testDb();
    }
  }, []);

  async function testDb() {
    setDbStatus('loading');
    setMessage('Attempting to query database...');
    
    try {
      const supabase = createClient();
      
      // We use a try-catch block for the specific call to handle the "Proxy" or "Undefined" case
      const query = supabase.from('friends').select('count', { count: 'exact', head: true });
      
      if (typeof query.then !== 'function') {
        throw new Error('Supabase client not initialized correctly. Check your environment variables.');
      }

      const { error } = await query;
      
      if (error) {
        if (error.code === 'PGRST116' || error.code === '42P01') {
          setDbStatus('success');
          setMessage('Connected to Supabase!');
          setDetails('Note: The "friends" table was not found. This is normal if you haven\'t run the SQL schema yet.');
        } else {
          throw error;
        }
      } else {
        setDbStatus('success');
        setMessage('Full Connection Success!');
        setDetails('Database is connected and the "friends" table is ready.');
      }
    } catch (err: any) {
      setDbStatus('error');
      setMessage('Database connection failed.');
      setDetails(err.message || 'Unknown error occurred.');
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans">
      <div className="max-w-xl w-full bg-zinc-900 border border-zinc-800 rounded-[32px] p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-600/20 rounded-2xl flex items-center justify-center">
            <Database className="text-indigo-500" size={24} />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Supabase Diagnostics</h1>
        </div>

        <div className="space-y-6">
          {/* Step 1: Environment Variables */}
          <div className="bg-black/30 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4 flex items-center gap-2">
              1. Environment Variables
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-sm">NEXT_PUBLIC_SUPABASE_URL</span>
                {envStatus.url ? <CheckCircle2 className="text-emerald-500" size={18} /> : <XCircle className="text-rose-500" size={18} />}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 text-sm">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>
                {envStatus.key ? <CheckCircle2 className="text-emerald-500" size={18} /> : <XCircle className="text-rose-500" size={18} />}
              </div>
            </div>
            
            {(!envStatus.url || !envStatus.key) && (
              <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex gap-3">
                <AlertTriangle className="text-rose-500 shrink-0" size={18} />
                <p className="text-xs text-rose-200 leading-relaxed">
                  Variables are missing. Create <strong>.env.local</strong> in your root folder and restart your terminal.
                </p>
              </div>
            )}
          </div>

          {/* Step 2: Database Connection */}
          <div className="bg-black/30 rounded-2xl p-6 border border-zinc-800">
            <h2 className="text-sm font-black uppercase tracking-widest text-zinc-500 mb-4">
              2. Database Ping
            </h2>
            
            {dbStatus === 'idle' ? (
              <p className="text-zinc-600 text-sm italic">Waiting for environment variables...</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {dbStatus === 'loading' && <Loader2 className="animate-spin text-indigo-500" size={18} />}
                  {dbStatus === 'success' && <CheckCircle2 className="text-emerald-500" size={18} />}
                  {dbStatus === 'error' && <XCircle className="text-rose-500" size={18} />}
                  <span className="text-white font-bold text-sm">{message}</span>
                </div>
                
                {details && (
                  <div className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex gap-3">
                    <Info className="text-indigo-400 shrink-0" size={18} />
                    <p className="text-xs text-indigo-200 leading-relaxed">{details}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button 
            onClick={() => window.location.reload()}
            className="flex-1 py-3 bg-white text-black rounded-xl font-bold hover:bg-zinc-200 transition-colors text-sm"
          >
            Refresh Page
          </button>
          <Link 
            href="/"
            className="flex-1 py-3 bg-zinc-800 text-white rounded-xl font-bold hover:bg-zinc-700 transition-colors text-sm text-center"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
