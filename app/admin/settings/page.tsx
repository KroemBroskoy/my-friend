'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useTheme } from '@/app/components/providers/ThemeProvider';
import { useRouter } from 'next/navigation';
import { 
  User, 
  Mail, 
  Bell, 
  Lock, 
  Shield, 
  Palette, 
  Save, 
  Loader2, 
  Camera,
  Database,
  Upload,
  KeyRound,
  Trash2,
  CheckCircle2,
  Sun,
  Moon,
  FileText,
  Eye,
  RefreshCcw,
  Globe,
  AlertTriangle
} from 'lucide-react';

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { theme, setTheme } = useTheme();
  const supabase = createClient();
  const router = useRouter();

  const [profile, setProfile] = useState({
    id: '',
    full_name: '',
    email: '',
    bio: '',
    avatar_url: '',
    notification_settings: {
      birthday_reminders: true,
      memory_anniversaries: true,
      system_updates: false
    },
    privacy_settings: {
      public_profile: true,
      show_email: false,
      allow_indexing: true
    }
  });

  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    async function fetchProfile() {
      try {
        setError(null);
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;

        if (user) {
          const { data, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (profileError) throw profileError;

          if (data) {
            setProfile({
              id: user.id,
              full_name: data.full_name || '',
              email: user.email || '',
              bio: data.bio || '',
              avatar_url: data.avatar_url || '',
              notification_settings: data.notification_settings || {
                birthday_reminders: true,
                memory_anniversaries: true,
                system_updates: false
              },
              privacy_settings: data.privacy_settings || {
                public_profile: true,
                show_email: false,
                allow_indexing: true
              }
            });
            setAvatarPreview(data.avatar_url);
          }
        }
      } catch (err: any) {
        console.error('Error fetching profile:', err);
        setError(err.message === 'Failed to fetch' 
          ? 'មិនអាចភ្ជាប់ទៅកាន់ម៉ាស៊ីនមេបានទេ (Network Error)។ សូមពិនិត្យមើលការភ្ជាប់អ៊ីនធឺណិត ឬការកំណត់ Supabase របស់អ្នក។' 
          : err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleToggleNotification = async (key: string) => {
    const newSettings = {
      ...profile.notification_settings,
      [key]: !profile.notification_settings[key as keyof typeof profile.notification_settings]
    };
    setProfile({ ...profile, notification_settings: newSettings });
    try {
      await supabase.from('profiles').update({ notification_settings: newSettings }).eq('id', profile.id);
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    }
  };

  const handleTogglePrivacy = async (key: string) => {
    const newSettings = {
      ...profile.privacy_settings,
      [key]: !profile.privacy_settings[key as keyof typeof profile.privacy_settings]
    };
    setProfile({ ...profile, privacy_settings: newSettings });
    try {
      await supabase.from('profiles').update({ privacy_settings: newSettings }).eq('id', profile.id);
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      let finalAvatarUrl = profile.avatar_url;
      if (avatarFile) {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `${profile.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, avatarFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
        finalAvatarUrl = data.publicUrl;
      }
      const { error } = await supabase.from('profiles').update({ 
        full_name: profile.full_name, 
        bio: profile.bio, 
        avatar_url: finalAvatarUrl, 
        updated_at: new Date().toISOString() 
      }).eq('id', profile.id);
      
      if (error) throw error;
      alert('ព័ត៌មានផ្ទាល់ខ្លួនត្រូវបានធ្វើបច្ចុប្បន្នភាព!');
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) return alert('ពាក្យសម្ងាត់មិនត្រូវគ្នាទេ!');
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordData.newPassword });
      if (error) throw error;
      alert('ពាក្យសម្ងាត់ត្រូវបានផ្លាស់ប្តូរ!');
      setPasswordData({ newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExportPDF = async () => {
    setSaving(true);
    try {
      const [friendsRes, memoriesRes] = await Promise.all([
        supabase.from('friends').select('*'),
        supabase.from('memories').select('*')
      ]);

      const friends = friendsRes.data || [];
      const memories = memoriesRes.data || [];

      // Create a hidden iframe for printing
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      document.body.appendChild(iframe);

      const htmlContent = `
        <html>
          <head>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;700&display=swap');
              body { font-family: 'Kantumruy Pro', Arial, sans-serif; padding: 40px; color: #1a1a1a; line-height: 1.6; }
              .header { border-bottom: 4px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; }
              .logo { font-size: 28px; font-weight: bold; color: #4f46e5; }
              .info { text-align: right; font-size: 14px; }
              .section { margin-bottom: 30px; }
              .section-title { font-size: 20px; font-weight: bold; color: #4f46e5; border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 20px; }
              .stats { display: flex; gap: 20px; margin-bottom: 30px; }
              .stat-box { flex: 1; background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
              .stat-label { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: bold; }
              .stat-value { font-size: 20px; font-weight: bold; margin-top: 5px; }
              table { width: 100%; border-collapse: collapse; }
              th { background: #f1f5f9; padding: 12px; border: 1px solid #e2e8f0; text-align: left; font-size: 14px; }
              td { padding: 12px; border: 1px solid #e2e8f0; font-size: 14px; }
              .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #eee; padding-top: 20px; }
              @media print {
                body { padding: 0; }
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo">MYFRIEND ADMIN</div>
              <div class="info">
                <p style="margin:0">កាលបរិច្ឆេទ: ${new Date().toLocaleDateString('km-KH')}</p>
                <p style="margin:0">លេខយោង: #MF-${Date.now().toString().slice(-6)}</p>
              </div>
            </div>

            <div class="section">
              <div class="section-title">របាយការណ៍សង្ខេប (Summary Report)</div>
              <div class="stats">
                <div class="stat-box">
                  <div class="stat-label">អ្នកគ្រប់គ្រង</div>
                  <div class="stat-value">${profile.full_name}</div>
                </div>
                <div class="stat-box">
                  <div class="stat-label">មិត្តភក្តិសរុប</div>
                  <div class="stat-value">${friends.length} នាក់</div>
                </div>
                <div class="stat-box">
                  <div class="stat-label">ការចងចាំ</div>
                  <div class="stat-value">${memories.length} ករណី</div>
                </div>
              </div>
            </div>

            <div class="section">
              <div class="section-title">បញ្ជីមិត្តភក្តិ (Friends List)</div>
              <table>
                <thead>
                  <tr>
                    <th>ឈ្មោះ</th>
                    <th>ឈ្មោះហៅក្រៅ</th>
                    <th>កម្រិតស្និទ្ធស្នាល</th>
                  </tr>
                </thead>
                <tbody>
                  ${friends.length > 0 ? friends.map((f: any) => `
                    <tr>
                      <td>${f.name}</td>
                      <td>${f.nickname || '-'}</td>
                      <td>${'⭐'.repeat(f.closeness_level || 0)}</td>
                    </tr>
                  `).join('') : '<tr><td colspan="3" style="text-align:center">មិនទាន់មានទិន្នន័យ</td></tr>'}
                </tbody>
              </table>
            </div>

            <div class="footer">
              <p>របាយការណ៍នេះត្រូវបានបង្កើតដោយស្វ័យប្រវត្តិពីប្រព័ន្ធ MyFriend Admin</p>
              <p>© ${new Date().getFullYear()} MyFriend. រក្សាសិទ្ធិគ្រប់យ៉ាង។</p>
            </div>
          </body>
        </html>
      `;

      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();

        // Wait for fonts to load then print
        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          // Remove iframe after a delay
          setTimeout(() => document.body.removeChild(iframe), 1000);
        }, 500);
      }

    } catch (err: any) {
      alert('កំហុសក្នុងការទាញយក PDF៖ ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleClearData = async () => {
    const confirmed = confirm('តើអ្នកប្រាកដថាចង់សម្អាតទិន្នន័យទាំងអស់មែនទេ? មិត្តភក្តិ និងការចងចាំទាំងអស់នឹងត្រូវលុបចោល ប៉ុន្តែគណនីរបស់អ្នកនៅរក្សាទុកដដែល។');
    if (!confirmed) return;

    setSaving(true);
    try {
      const { error: friendsError } = await supabase.from('friends').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      const { error: memoriesError } = await supabase.from('memories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      if (friendsError) throw friendsError;
      if (memoriesError) throw memoriesError;

      alert('ទិន្នន័យទាំងអស់ត្រូវបានសម្អាត!');
    } catch (err: any) {
      alert('កំហុស៖ ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = confirm('តើអ្នកប្រាកដថាចង់លុបគណនីមែនទេ? រាល់ទិន្នន័យទាំងអស់នឹងត្រូវបាត់បង់ជារៀងរហូត ហើយមិនអាចយកមកវិញបានទេ។');
    if (!confirmed) return;

    setSaving(true);
    try {
      const { error: profileError } = await supabase.from('profiles').delete().eq('id', profile.id);
      if (profileError) throw profileError;

      await supabase.auth.signOut();
      router.push('/login');
    } catch (err: any) {
      alert('កំហុសក្នុងការលុបគណនី៖ ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', name: 'ប្រវត្តិរូប', icon: User },
    { id: 'notifications', name: 'ការជូនដំណឹង', icon: Bell },
    { id: 'appearance', name: 'រូបរាង', icon: Palette },
    { id: 'security', name: 'សុវត្ថិភាព', icon: Shield },
    { id: 'data', name: 'ទិន្នន័យ និងឯកជនភាព', icon: Database },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center p-6">
        <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="text-rose-500" size={40} />
        </div>
        <h3 className="text-2xl font-black text-white mb-2">មានបញ្ហាក្នុងការតភ្ជាប់</h3>
        <p className="text-zinc-500 max-w-md mb-8">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-black flex items-center gap-2 hover:bg-indigo-700 transition-all"
        >
          <RefreshCcw size={18} /> ព្យាយាមម្តងទៀត
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-black tracking-tighter text-white mb-2 leading-tight">ការកំណត់</h1>
        <p className="text-zinc-500 font-medium text-lg">គ្រប់គ្រងគណនី និងចំណូលចិត្តកម្មវិធីរបស់អ្នក។</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        <aside className="lg:w-72 space-y-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-4">
                <tab.icon size={20} />
                {tab.name}
              </div>
            </button>
          ))}
        </aside>

        <div className="flex-1 bg-white/5 backdrop-blur-xl rounded-[48px] border border-white/10 shadow-2xl overflow-hidden">
          <div className="p-10 lg:p-16">
            
            {activeTab === 'profile' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex flex-col sm:flex-row items-center gap-10 pb-12 border-b border-white/5">
                  <div className="relative group">
                    <div className="w-40 h-40 bg-white/5 rounded-[40px] overflow-hidden border-4 border-white/10 shadow-2xl relative">
                      <img src={avatarPreview || `https://i.pravatar.cc/400?u=${profile.id}`} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="" />
                      <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Upload size={32} className="text-white" />
                        <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                      </label>
                    </div>
                    <div className="absolute -bottom-2 -right-2 p-3 bg-indigo-600 text-white rounded-2xl shadow-xl border border-white/20">
                      <Camera size={20} />
                    </div>
                  </div>
                  <div className="text-center sm:text-left">
                    <h3 className="text-3xl font-black text-white tracking-tight mb-1">{profile.full_name || 'អ្នកប្រើប្រាស់'}</h3>
                    <p className="text-zinc-500 text-lg font-medium mb-6">{profile.email}</p>
                    <label className="bg-white/5 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all border border-white/10 cursor-pointer">
                      ប្តូររូបភាព
                      <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                    </label>
                  </div>
                </div>
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ឈ្មោះពេញ</label>
                      <div className="relative group/input">
                        <User className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-indigo-500 transition-colors" size={20} />
                        <input type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-white text-lg font-bold" value={profile.full_name} onChange={e => setProfile({...profile, full_name: e.target.value})} />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">អាសយដ្ឋានអ៊ីមែល</label>
                      <div className="relative">
                        <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-700" size={20} />
                        <input type="email" disabled className="w-full bg-white/[0.02] border border-white/5 rounded-2xl py-5 pl-14 pr-6 text-zinc-600 cursor-not-allowed font-bold" value={profile.email} />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ជីវប្រវត្តិសង្ខេប (Bio)</label>
                    <textarea rows={4} className="w-full bg-white/5 border border-white/10 rounded-[32px] py-5 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-white text-lg font-medium leading-relaxed" placeholder="រៀបរាប់បន្តិចបន្តួចអំពីខ្លួនអ្នក..." value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} />
                  </div>
                </div>
                <div className="pt-10 border-t border-white/5 flex justify-end gap-6">
                  <button onClick={handleSaveProfile} disabled={saving} className="w-full sm:w-auto bg-indigo-600 text-white px-12 py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-600/20 disabled:opacity-50 group/btn">
                    {saving ? <Loader2 className="animate-spin" size={28} /> : <><Save size={28} /> រក្សាទុកការផ្លាស់ប្តូរ</>}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4 mb-8">
                  <Bell className="text-indigo-500" size={28} />
                  <h3 className="text-3xl font-black text-white tracking-tighter">ការជូនដំណឹង</h3>
                </div>
                <div className="space-y-6">
                  {[
                    { id: 'birthday_reminders', title: 'រំលឹកថ្ងៃខួបកំណើត' },
                    { id: 'memory_anniversaries', title: 'ខួបនៃការចងចាំ' },
                    { id: 'system_updates', title: 'បច្ចុប្បន្នភាពប្រព័ន្ធ' },
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-8 bg-white/5 rounded-[32px] border border-white/5 group hover:bg-white/10 transition-all">
                      <div><p className="font-black text-lg text-white mb-1">{item.title}</p></div>
                      <button onClick={() => handleToggleNotification(item.id)} className={`w-14 h-8 rounded-full relative transition-all duration-300 ${profile.notification_settings[item.id as keyof typeof profile.notification_settings] ? 'bg-indigo-600' : 'bg-zinc-800'}`}>
                        <div className={`absolute top-1.5 w-5 h-5 bg-white rounded-full shadow-lg transition-all duration-300 ${profile.notification_settings[item.id as keyof typeof profile.notification_settings] ? 'right-1.5' : 'left-1.5'}`}></div>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4 mb-8">
                  <Palette className="text-indigo-500" size={28} />
                  <h3 className="text-3xl font-black text-white tracking-tighter">រូបរាង</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div 
                    onClick={() => setTheme('dark')}
                    className={`p-8 rounded-[40px] border-4 transition-all cursor-pointer relative overflow-hidden group ${theme === 'dark' ? 'bg-indigo-600 border-white/20 shadow-2xl' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                  >
                    <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors"></div>
                    <div className="flex items-center gap-3 mb-4 relative z-10">
                      <Moon size={24} className={theme === 'dark' ? 'text-white' : 'text-zinc-500'} />
                      <h4 className="text-xl font-black text-white">រចនាប័ទ្មងងឹត</h4>
                    </div>
                    <p className={`${theme === 'dark' ? 'text-indigo-100' : 'text-zinc-500'} text-sm font-medium relative z-10`}>រចនាប័ទ្មលំនាំដើមសម្រាប់បទពិសោធន៍ដ៏អស្ចារ្យ។</p>
                    {theme === 'dark' && <div className="mt-8 flex justify-end relative z-10"><CheckCircle2 className="text-white" size={32} /></div>}
                  </div>
                  <div 
                    onClick={() => setTheme('light')}
                    className={`p-8 rounded-[40px] border-4 transition-all cursor-pointer relative overflow-hidden group ${theme === 'light' ? 'bg-indigo-600 border-white/20 shadow-2xl' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                  >
                    <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors"></div>
                    <div className="flex items-center gap-3 mb-4 relative z-10">
                      <Sun size={24} className={theme === 'light' ? 'text-white' : 'text-zinc-500'} />
                      <h4 className="text-xl font-black text-white">រចនាប័ទ្មភ្លឺ</h4>
                    </div>
                    <p className={`${theme === 'light' ? 'text-indigo-100' : 'text-zinc-500'} text-sm font-medium relative z-10`}>បទពិសោធន៍ដែលភ្លឺស្វាង និងច្បាស់លាស់។</p>
                    {theme === 'light' && <div className="mt-8 flex justify-end relative z-10"><CheckCircle2 className="text-white" size={32} /></div>}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4 mb-8">
                  <Shield className="text-rose-500" size={28} />
                  <h3 className="text-3xl font-black text-white tracking-tighter">សុវត្ថិភាព</h3>
                </div>
                <form onSubmit={handleUpdatePassword} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ពាក្យសម្ងាត់ថ្មី</label>
                      <div className="relative group/input">
                        <KeyRound className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-rose-500 transition-colors" size={20} />
                        <input required type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:ring-2 focus:ring-rose-500 outline-none transition-all text-white text-lg font-bold" value={passwordData.newPassword} onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})} />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">បញ្ជាក់ពាក្យសម្ងាត់</label>
                      <div className="relative group/input">
                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within/input:text-rose-500 transition-colors" size={20} />
                        <input required type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 pl-14 pr-6 focus:ring-2 focus:ring-rose-500 outline-none transition-all text-white text-lg font-bold" value={passwordData.confirmPassword} onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})} />
                      </div>
                    </div>
                  </div>
                  <button disabled={saving} type="submit" className="w-full bg-rose-600 text-white py-5 rounded-[24px] font-black text-xl flex items-center justify-center gap-4 hover:bg-rose-700 transition-all shadow-xl shadow-rose-600/20 disabled:opacity-50">
                    {saving ? <Loader2 className="animate-spin" size={28} /> : <><Shield size={28} /> ផ្លាស់ប្តូរពាក្យសម្ងាត់</>}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'data' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4 mb-8">
                  <Database className="text-indigo-500" size={28} />
                  <h3 className="text-3xl font-black text-white tracking-tighter">ទិន្នន័យ និងឯកជនភាព</h3>
                </div>

                {/* Privacy Controls */}
                <div className="space-y-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ការគ្រប់គ្រងឯកជនភាព</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      { id: 'public_profile', title: 'បង្ហាញប្រវត្តិរូបជាសាធារណៈ', icon: Eye },
                      { id: 'show_email', title: 'បង្ហាញអ៊ីមែលរបស់អ្នក', icon: Mail },
                      { id: 'allow_indexing', title: 'អនុញ្ញាតឱ្យស្វែងរកតាម Google', icon: Globe },
                    ].map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-6 bg-white/5 rounded-[24px] border border-white/5 group hover:bg-white/10 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-indigo-600/10 text-indigo-500 rounded-xl">
                            <item.icon size={20} />
                          </div>
                          <p className="font-black text-white">{item.title}</p>
                        </div>
                        <button onClick={() => handleTogglePrivacy(item.id)} className={`w-12 h-7 rounded-full relative transition-all duration-300 ${profile.privacy_settings[item.id as keyof typeof profile.privacy_settings] ? 'bg-indigo-600' : 'bg-zinc-800'}`}>
                          <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-lg transition-all duration-300 ${profile.privacy_settings[item.id as keyof typeof profile.privacy_settings] ? 'right-1' : 'left-1'}`}></div>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Data Management */}
                <div className="space-y-6">
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">ការគ្រប់គ្រងទិន្នន័យ</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="p-8 bg-white/5 rounded-[32px] border border-white/5 group hover:bg-white/10 transition-all">
                      <h4 className="font-black text-lg text-white mb-4">ទាញយករបាយការណ៍</h4>
                      <button 
                        onClick={handleExportPDF}
                        disabled={saving}
                        className="w-full bg-white/5 text-white px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 transition-all border border-white/10 flex items-center justify-center gap-3 disabled:opacity-50"
                      >
                        {saving ? <Loader2 className="animate-spin" size={18} /> : <FileText size={18} />}
                        ទាញយក (PDF)
                      </button>
                    </div>
                    <div className="p-8 bg-amber-500/5 rounded-[32px] border border-amber-500/10 group hover:bg-amber-500/10 transition-all">
                      <h4 className="font-black text-lg text-amber-500 mb-4">សម្អាតទិន្នន័យ</h4>
                      <button 
                        onClick={handleClearData}
                        disabled={saving}
                        className="w-full bg-amber-600/10 text-amber-500 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-amber-600 hover:text-white transition-all border border-amber-500/20 flex items-center justify-center gap-3 disabled:opacity-50"
                      >
                        {saving ? <Loader2 className="animate-spin" size={18} /> : <RefreshCcw size={18} />}
                        លុបទិន្នន័យទាំងអស់
                      </button>
                    </div>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="pt-8 border-t border-white/5">
                  <div className="p-8 bg-rose-500/5 rounded-[32px] border border-rose-500/10 group hover:bg-rose-500/10 transition-all flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div>
                      <h4 className="font-black text-lg text-rose-500 mb-1">លុបគណនីជារៀងរហូត</h4>
                      <p className="text-sm text-zinc-500 font-medium">រាល់ទិន្នន័យរបស់អ្នកនឹងត្រូវបាត់បង់ជារៀងរហូត។</p>
                    </div>
                    <button 
                      onClick={handleDeleteAccount}
                      disabled={saving}
                      className="bg-rose-600 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-rose-700 transition-all shadow-xl shadow-rose-600/20 flex items-center gap-3 disabled:opacity-50"
                    >
                      {saving ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                      លុបគណនី
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
