'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Settings, Menu, X, User as UserIcon, Heart, Laugh, ImageIcon, Cake, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import GlobalSearch from './GlobalSearch';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        setUserProfile(data);
      }
    }
    getProfile();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'បញ្ជីមិត្តភក្តិ', href: '/directory', icon: Users },
    { name: 'ការចងចាំ', href: '/memories', icon: ImageIcon },
    { name: 'រូបកំប្លែង', href: '/jokes', icon: Laugh },
    { name: 'ថ្ងៃខួបកំណើត', href: '/birthdays', icon: Cake },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isScrolled 
        ? 'bg-[#030712]/80 backdrop-blur-2xl border-b border-white/10 py-3' 
        : 'bg-transparent py-6'
    }`}>
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo - Updated to match Owner Broskoy */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform duration-300 shrink-0">
              <UserIcon className="text-white" size={22} />
            </div>
            <div className="absolute -top-1 -right-1 bg-amber-400 text-black p-1 rounded-lg shadow-xl group-hover:scale-110 transition-transform">
              <Sparkles size={10} fill="currentColor" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-xl lg:text-2xl font-black tracking-tighter text-white leading-none">
              មិត្តភក្តិខ្ញុំ
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
              Owner Broskoy
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-10">
          <div className="flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.href}
                  href={link.href} 
                  className={`relative group flex items-center gap-2 text-base font-black tracking-tight transition-all ${
                    isActive ? 'text-indigo-400' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{link.name}</span>
                  {isActive && (
                    <span className="absolute -bottom-1.5 left-0 w-full h-0.5 bg-indigo-500 rounded-full animate-in fade-in zoom-in duration-300"></span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="h-6 w-px bg-white/10 mx-2"></div>

          <GlobalSearch />

          {/* User Actions */}
          <div className="flex items-center gap-5">
            {userProfile ? (
              <div className="flex items-center gap-5">
                <Link href="/wishlist" className="p-2 text-zinc-500 hover:text-rose-500 transition-colors">
                  <Heart size={24} />
                </Link>
                {userProfile.role === 'admin' && (
                  <Link href="/admin" className="p-2.5 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-indigo-600 hover:border-indigo-500 transition-all shadow-xl">
                    <Settings size={20} />
                  </Link>
                )}
                <Link href="/settings" className="group">
                  <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/10 shadow-lg group-hover:border-indigo-500 transition-all">
                    {userProfile.avatar_url ? (
                      <img src={userProfile.avatar_url} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                        <UserIcon size={22} className="text-zinc-500" />
                      </div>
                    )}
                  </div>
                </Link>
              </div>
            ) : (
              <Link href="/login" className="bg-indigo-600 text-white px-7 py-3 rounded-xl font-black text-sm tracking-tight hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
                ចូលប្រើ
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="lg:hidden p-2 text-white"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={32} /> : <Menu size={32} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-[#030712]/95 backdrop-blur-3xl border-t border-white/10 p-8 animate-in slide-in-from-top duration-300 shadow-2xl">
          <div className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-4 text-2xl font-black text-white tracking-tighter"
              >
                <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center text-indigo-400 border border-white/5">
                  <link.icon size={22} />
                </div>
                {link.name}
              </Link>
            ))}
            <div className="h-px bg-white/5 my-2"></div>
            <Link href="/wishlist" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 text-2xl font-black text-rose-500 tracking-tighter">
              <div className="w-11 h-11 bg-rose-500/10 rounded-xl flex items-center justify-center border border-rose-500/10">
                <Heart size={22} />
              </div>
              បញ្ជីដែលចូលចិត្ត
            </Link>
            {userProfile ? (
              <>
                <Link href="/settings" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 text-2xl font-black text-white tracking-tighter">
                  <div className="w-11 h-11 bg-white/5 rounded-xl flex items-center justify-center border border-white/5">
                    <Settings size={22} />
                  </div>
                  ការកំណត់
                </Link>
                {userProfile.role === 'admin' && (
                  <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 text-2xl font-black text-indigo-500 tracking-tighter">
                    <div className="w-11 h-11 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/10">
                      <Settings size={22} />
                    </div>
                    ផ្ទាំងគ្រប់គ្រង
                  </Link>
                )}
              </>
            ) : (
              <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 text-2xl font-black text-indigo-500 tracking-tighter">
                <div className="w-11 h-11 bg-indigo-500/10 rounded-xl flex items-center justify-center border border-indigo-500/10">
                  <UserIcon size={22} />
                </div>
                ចូលប្រើ
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
