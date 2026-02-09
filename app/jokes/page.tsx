'use client';

import React, { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function JokesPage() {
  const [jokes, setJokes] = useState([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchJokes() {
      try {
        const { data, error } = await supabase.from('jokes').select('*').order('created_at', { ascending: false });
        if (error) throw error;
        setJokes(data || []);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchJokes();
  }, []);

  return (
    <div className="min-h-screen selection:bg-indigo-500 selection:text-white">
      <Navbar />
      
      <main className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          
          <div className="mb-12">
            <h1 className="text-2xl lg:text-3xl font-black tracking-tighter text-white mb-4 leading-tight">
              រូប <span className="text-indigo-600">កំប្លែង</span>
            </h1>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
              <p className="text-zinc-500 font-bold">កំពុងរៀបចំរូបភាព...</p>
            </div>
          ) : (
            <div className="columns-1 md:columns-3 xl:columns-5 gap-6 space-y-6">
              {jokes.map((joke: any) => (
                <Link 
                  key={joke.id} 
                  href={`/jokes/${joke.id}`}
                  className="break-inside-avoid relative group rounded-[32px] overflow-hidden shadow-xl transition-all duration-500 hover:scale-[1.02] block border border-white/5"
                >
                  <img src={joke.image_url} className="w-full h-auto object-cover" alt={joke.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 p-6 flex flex-col justify-end">
                    <h3 className="text-lg font-black text-white mb-1 tracking-tight">{joke.title}</h3>
                    {joke.description && <p className="text-zinc-300 text-xs font-medium line-clamp-2 leading-relaxed">{joke.description}</p>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
