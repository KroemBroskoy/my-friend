'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { 
  LayoutDashboard, 
  Users, 
  Image as ImageIcon, 
  Settings, 
  LogOut, 
  ChevronRight,
  Home,
  User as UserIcon,
  Laugh
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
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
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const menuItems = [
    { name: 'ទិដ្ឋភាពទូទៅ', href: '/admin', icon: LayoutDashboard },
    { name: 'មិត្តភក្តិ', href: '/admin/friends', icon: Users },
    { name: 'ការចងចាំ', href: '/admin/memories', icon: ImageIcon },
    { name: 'រូបកំប្លែង', href: '/admin/jokes', icon: Laugh },
    { name: 'ការកំណត់', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex relative">
      {/* Sidebar - Glassmorphism */}
      <aside className="w-72 bg-white/5 backdrop-blur-3xl border-r border-white/10 hidden lg:flex flex-col relative z-20">
        <div className="p-8">
          <Link href="/" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Users className="text-white" size={24} />
            </div>
            <span className="text-2xl font-black tracking-tighter text-white">មិត្តភក្តិខ្ញុំ</span>
          </Link>

          <nav className="space-y-3">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-5 py-4 rounded-[20px] text-sm font-black uppercase tracking-widest transition-all ${
                    isActive 
                      ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <item.icon size={20} />
                    {item.name}
                  </div>
                  {isActive && <ChevronRight size={16} />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-white/5">
          <Link href="/" className="flex items-center gap-3 text-zinc-500 hover:text-white text-sm font-black uppercase tracking-widest mb-8 transition-colors">
            <Home size={20} /> គេហទំព័រ
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 text-rose-500 hover:text-rose-400 text-sm font-black uppercase tracking-widest transition-colors"
          >
            <LogOut size={20} /> ចាកចេញ
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Top Header - Glassmorphism */}
        <header className="h-24 bg-white/5 backdrop-blur-2xl border-b border-white/10 flex items-center justify-between px-10">
          <h2 className="text-xl font-black text-white tracking-tighter">ផ្ទាំងគ្រប់គ្រង</h2>
          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-base font-black text-white leading-none mb-1">{userProfile?.full_name || 'អ្នកប្រើប្រាស់'}</p>
              <p className="text-[10px] text-indigo-400 uppercase font-black tracking-[0.2em]">
                {userProfile?.role === 'admin' ? 'អ្នកគ្រប់គ្រងប្រព័ន្ធ' : 'សមាជិក'}
              </p>
            </div>
            <div className="w-12 h-12 bg-white/5 rounded-2xl border border-white/10 overflow-hidden flex items-center justify-center shadow-xl">
              {userProfile?.avatar_url ? (
                <img src={userProfile.avatar_url} className="w-full h-full object-cover" alt="" />
              ) : (
                <UserIcon className="text-zinc-500" size={24} />
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
