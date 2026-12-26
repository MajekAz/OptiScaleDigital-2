import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BlogPost } from '../types';
import { Button } from '../components/Button';
import {
  Trash2, Edit, Plus, Save, X, Loader2, Lock, LogOut,
  LayoutDashboard, FileText, Image as ImageIcon, ExternalLink,
  MessageSquare, Calendar as CalendarIcon, Users, Upload, ImagePlus,
  AlertTriangle, Database, Info, Mail,
  RefreshCw, Activity, ArrowUpRight, ArrowDownRight, ChevronRight
} from 'lucide-react';
import { SEO } from '../components/SEO';
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
  Cell, PieChart, Pie
} from 'recharts';

type AdminView = 'dashboard' | 'all-posts' | 'create' | 'leads' | 'media';

interface MediaFile {
  url: string;
  name: string;
  date: string;
}

interface Lead {
  id: string | number;
  name: string;
  email: string;
  message?: string;
  service?: string;
  booking_date?: string;
  booking_time?: string;
  created_at: string;
  type: 'contact' | 'booking' | 'subscriber';
}

export const AdminDashboard: React.FC = () => {
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [csrfToken, setCsrfToken] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [backendUnavailable, setBackendUnavailable] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ type: 'post' | 'lead'; id: string | number; leadType?: Lead['type']; label: string } | null>(null);

  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Data State
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Derived charts from real authenticated server records (zero fake leads)
  const serviceDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach((lead) => {
      const key = (lead.service || (lead.type === 'subscriber' ? 'Newsletter' : 'General')).trim() || 'General';
      counts[key] = (counts[key] || 0) + 1;
    });
    const palette = ['#3b82f6', '#10b981', '#a855f7', '#06b6d4', '#f59e0b'];
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (entries.length === 0) {
      return [{ name: 'No enquiries yet', value: 1, color: '#334155' }];
    }
    return entries.map(([name, value], idx) => ({ name, value, color: palette[idx % palette.length] }));
  }, [leads]);

  const analyticsData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const buckets: Record<string, number> = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    leads.forEach((lead) => {
      const d = new Date(lead.created_at);
      if (!Number.isNaN(d.getTime())) {
        const idx = (d.getDay() + 6) % 7;
        buckets[days[idx]] += 1;
      }
    });
    return days.map((name) => ({ name, leads: buckets[name] }));
  }, [leads]);

  // Edit/Create State
  const [currentPost, setCurrentPost] = useState<BlogPost>({
    title: '',
    excerpt: '',
    content: '',
    author: 'OptiScale Team',
    category: 'Web Design',
    image: '',
    status: 'draft',
    scheduled_at: '',
    date: new Date().toISOString().split('T')[0]
  });

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  }, []);

  const clearAuthState = useCallback(() => {
    setIsAuthenticated(false);
    setAdminUsername('');
    setCsrfToken('');
    setPosts([]);
    setLeads([]);
    setMediaFiles([]);
  }, []);

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [postRes, leadRes] = await Promise.all([
        fetch('/api/blog.php', { credentials: 'include', cache: 'no-store' }),
        fetch('/api/admin_data.php', { credentials: 'include', cache: 'no-store' }),
      ]);

      if (postRes.status === 401 || leadRes.status === 401) {
        clearAuthState();
        setLoginError('Your session has expired. Please sign in again.');
        return;
      }

      if (!postRes.ok) {
        throw new Error('Could not load blog posts from the server.');
      }
      const postData = await postRes.json();
      setPosts(Array.isArray(postData) ? postData : []);

      if (!leadRes.ok) {
        throw new Error('Could not load enquiries from the server.');
      }
      const leadData = await leadRes.json();
      if (leadData && leadData.success && Array.isArray(leadData.data)) {
        setLeads(leadData.data);
      } else {
        setLeads([]);
      }
    } catch (e) {
      showNotice('error', e instanceof Error ? e.message : 'Unable to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  }, [clearAuthState, showNotice]);

  // Verify existing HttpOnly server session on mount and detect whether the PHP backend is available
  useEffect(() => {
    let active = true;
    const UNAVAILABLE_MSG =
      'The PHP/MySQL administrator backend is not available on this Node.js/static host. Administrator sign-in, enquiries, blog CMS, and image uploads require deploying api/ to a separate PHP/MySQL environment.';

    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth.php?action=me', {
          credentials: 'include',
          cache: 'no-store',
        });
        const ct = res.headers.get('content-type') || '';

        // 404/405/501 or non-JSON HTML fallback indicates PHP endpoints are not served here
        if (
          res.status === 404 ||
          res.status === 405 ||
          res.status === 501 ||
          !ct.includes('application/json')
        ) {
          if (active) setBackendUnavailable(UNAVAILABLE_MSG);
          return;
        }

        const data = await res.json();
        if (data?.phpBackendAvailable === false) {
          if (active) setBackendUnavailable(data.message || UNAVAILABLE_MSG);
          return;
        }

        if (!res.ok) {
          if (active && res.status === 503) {
            setBackendUnavailable(
              data?.message || 'The administrator backend is temporarily unavailable or not yet configured.'
            );
          }
          return;
        }

        if (active) {
          setBackendUnavailable(null);
          if (data.authenticated) {
            setIsAuthenticated(true);
            setAdminUsername(String(data.username || 'admin'));
            setCsrfToken(String(data.csrfToken || ''));
          }
        }
      } catch {
        if (active) {
          setBackendUnavailable(UNAVAILABLE_MSG);
        }
      } finally {
        if (active) setIsCheckingSession(false);
      }
    };
    checkSession();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated, fetchAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (backendUnavailable) return;
    setLoginError(null);
    if (!loginUsername.trim() || !loginPassword) {
      setLoginError('Please enter both username and password.');
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/auth.php?action=login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername.trim(),
          password: loginPassword,
        }),
      });
      const ct = res.headers.get('content-type') || '';
      if (
        res.status === 404 ||
        res.status === 405 ||
        res.status === 501 ||
        !ct.includes('application/json')
      ) {
        const msg =
          'The PHP/MySQL administrator backend is not available in this environment. Deploy api/ to a PHP/MySQL host to enable admin sign-in.';
        setBackendUnavailable(msg);
        setLoginError(null);
        return;
      }
      const data = await res.json();
      if (data?.phpBackendAvailable === false) {
        setBackendUnavailable(
          data.message ||
            'The PHP/MySQL administrator backend is not available in this environment.'
        );
        setLoginError(null);
        return;
      }
      if (!res.ok || !data.authenticated) {
        setLoginError(data.message || 'Invalid username or password.');
        return;
      }
      setLoginPassword('');
      setAdminUsername(String(data.username || loginUsername.trim()));
      setCsrfToken(String(data.csrfToken || ''));
      setIsAuthenticated(true);
    } catch {
      setLoginError('Unable to reach the authentication server. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setNotice(null);
    try {
      const res = await fetch('/api/auth.php?action=logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': csrfToken },
      });

      // If the server confirms the session is already invalid, clear local state cleanly
      if (res.status === 401) {
        clearAuthState();
        setLoginError(null);
        return;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Server did not confirm logout.');
      }

      const data = await res.json();
      if (data?.success !== true || data?.authenticated !== false) {
        throw new Error(data?.message || 'Server did not confirm logout.');
      }

      clearAuthState();
      setNotice(null);
      setLoginError(null);
    } catch {
      showNotice(
        'error',
        'Logout could not be confirmed by the server. Your session may still be active — please retry.'
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleSave = async (e: React.FormEvent, overrideStatus?: BlogPost['status']) => {
    e.preventDefault();
    setIsLoading(true);
    setNotice(null);
    const postToSave = { ...currentPost, status: overrideStatus || currentPost.status };
    try {
      const method = postToSave.id ? 'PUT' : 'POST';
      const res = await fetch('/api/blog.php', {
        method,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify(postToSave),
      });
      if (res.status === 401) {
        clearAuthState();
        setLoginError('Your session has expired. Please sign in again.');
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        showNotice('success', postToSave.id ? 'Article updated successfully.' : 'Article saved successfully.');
        await fetchAllData();
        setActiveView('all-posts');
      } else {
        throw new Error(data.message || 'Failed to save article.');
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to save article.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showNotice('error', 'Only JPG, PNG, and WebP images are permitted.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showNotice('error', 'Image must be 5 MB or smaller.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    setNotice(null);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/upload.php', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': csrfToken },
        body: formData,
      });

      if (res.status === 401) {
        clearAuthState();
        setLoginError('Your session has expired. Please sign in again.');
        return;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Upload endpoint did not return a valid JSON response.');
      }

      const data = await res.json();
      if (res.ok && data.success && data.url) {
        const newMedia = {
          url: String(data.url),
          name: String(data.name || file.name),
          date: new Date().toLocaleDateString('en-GB'),
        };
        setMediaFiles((prev) => [newMedia, ...prev]);
        if (activeView === 'create') {
          setCurrentPost((prev) => ({ ...prev, image: newMedia.url }));
        }
        showNotice('success', 'Image uploaded securely.');
      } else {
        throw new Error(data.message || 'Upload failed.');
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    setIsLoading(true);
    setNotice(null);

    try {
      const url = target.type === 'post'
        ? `/api/blog.php?id=${encodeURIComponent(String(target.id))}`
        : `/api/admin_data.php?type=${encodeURIComponent(target.leadType || '')}&id=${encodeURIComponent(String(target.id))}`;

      const res = await fetch(url, {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-CSRF-Token': csrfToken },
      });

      if (res.status === 401) {
        clearAuthState();
        setLoginError('Your session has expired. Please sign in again.');
        return;
      }

      const data = await res.json();
      if (res.ok && data.success) {
        showNotice('success', 'Record deleted.');
        await fetchAllData();
      } else {
        throw new Error(data.message || 'Delete failed.');
      }
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Unable to delete record.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center p-6">
        <SEO title="Admin Login" description="Restricted access" />
        <Loader2 className="animate-spin text-brand-cyan" size={36} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center p-6">
        <SEO title="Admin Login" description="Restricted access" />
        <form onSubmit={handleLogin} className="bg-brand-navy p-8 rounded-3xl shadow-2xl w-full max-w-md border border-slate-800">
          <div className="flex justify-center mb-5 text-brand-cyan"><Lock size={40} /></div>
          <h1 className="text-2xl font-bold text-white text-center mb-2">Admin Portal</h1>
          <p className="text-slate-400 text-xs text-center mb-7">Sign in with your administrator account.</p>

          {backendUnavailable && (
            <div role="status" className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed flex items-start gap-2.5">
              <Info size={16} className="shrink-0 mt-0.5 text-amber-300" />
              <span>{backendUnavailable}</span>
            </div>
          )}

          {loginError && !backendUnavailable && (
            <div role="alert" className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-2.5">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <label htmlFor="admin-username" className="block text-xs font-semibold text-slate-300 mb-1.5">Username</label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                disabled={Boolean(backendUnavailable)}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-700 bg-slate-900/60 text-white focus:border-brand-cyan outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                disabled={Boolean(backendUnavailable)}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-700 bg-slate-900/60 text-white focus:border-brand-cyan outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
          </div>

          <Button type="submit" fullWidth disabled={isLoggingIn || Boolean(backendUnavailable)}>
            {isLoggingIn ? <Loader2 className="animate-spin mx-auto" size={20} /> : backendUnavailable ? 'Backend Unavailable' : 'Sign In Securely'}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark text-slate-200 flex font-sans">
      <SEO title="Admin Dashboard" description="OptiScale CMS" />
      
      {/* Sidebar */}
      <aside className="w-64 bg-brand-navy border-r border-slate-800 flex flex-col hidden lg:flex sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center text-white font-black">O</div>
          <span className="font-bold text-white">Admin Console</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <SidebarLink active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon={<LayoutDashboard size={20} />} label="Overview" />
          <SidebarLink active={activeView === 'leads'} onClick={() => setActiveView('leads')} icon={<Users size={20} />} label="Enquiries" />
          <SidebarLink active={activeView === 'media'} onClick={() => setActiveView('media')} icon={<ImageIcon size={20} />} label="Media Library" />
          <SidebarLink active={activeView === 'all-posts'} onClick={() => setActiveView('all-posts')} icon={<FileText size={20} />} label="Blog Posts" />
          <SidebarLink active={activeView === 'create'} onClick={() => { setActiveView('create'); setCurrentPost({ title: '', excerpt: '', content: '', author: 'OptiScale Team', category: 'Web Design', image: '', status: 'published', scheduled_at: '', date: new Date().toISOString().split('T')[0] }); }} icon={<Plus size={20} />} label="New Post" />
        </nav>
        <button type="button" onClick={handleLogout} disabled={isLoggingOut} className="p-6 text-slate-400 hover:text-rose-400 disabled:opacity-50 flex items-center gap-3 transition-colors">
          {isLoggingOut ? <Loader2 size={20} className="animate-spin" /> : <LogOut size={20} />}
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <header className="min-h-16 border-b border-slate-800 bg-brand-navy/50 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3 sticky top-0 z-40">
          <h2 className="text-base sm:text-lg font-bold text-white capitalize truncate">{activeView.replace('-', ' ')}</h2>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
             {adminUsername && <span className="hidden sm:inline text-xs text-slate-400 font-medium">{adminUsername}</span>}
             <button onClick={fetchAllData} aria-label="Refresh data" className="p-2 text-slate-400 hover:text-white min-h-[40px] min-w-[40px] flex items-center justify-center"><RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} /></button>
             <button type="button" onClick={handleLogout} disabled={isLoggingOut} aria-label="Logout" className="lg:hidden p-2 text-slate-400 hover:text-rose-400 disabled:opacity-50 min-h-[40px] min-w-[40px] flex items-center justify-center">{isLoggingOut ? <Loader2 size={18} className="animate-spin" /> : <LogOut size={18} />}</button>
          </div>
        </header>

        {/* Mobile / Tablet Navigation Tabs */}
        <nav aria-label="Admin sections" className="lg:hidden flex items-center gap-2 overflow-x-auto border-b border-slate-800 bg-brand-navy px-4 py-2.5">
          {([
            { id: 'dashboard', label: 'Overview' },
            { id: 'leads', label: 'Enquiries' },
            { id: 'media', label: 'Media' },
            { id: 'all-posts', label: 'Posts' },
            { id: 'create', label: 'New Post' },
          ] as { id: AdminView; label: string }[]).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'create') {
                  setCurrentPost({ title: '', excerpt: '', content: '', author: 'OptiScale Team', category: 'Web Design', image: '', status: 'draft', scheduled_at: '', date: new Date().toISOString().split('T')[0] });
                }
                setActiveView(tab.id);
              }}
              className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap min-h-[38px] transition-colors ${
                activeView === tab.id ? 'bg-brand-blue text-white' : 'bg-slate-800/70 text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
          {notice && (
            <div
              role="status"
              className={`mb-6 p-4 rounded-xl border flex items-center justify-between gap-3 text-sm ${
                notice.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <span>{notice.text}</span>
              <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notification" className="opacity-70 hover:opacity-100">
                <X size={16} />
              </button>
            </div>
          )}

          {pendingDelete && (
            <div role="dialog" aria-modal="true" className="fixed inset-0 z-[200] bg-black/70 flex items-center justify-center p-4">
              <div className="bg-brand-navy border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                <h3 className="text-white font-bold text-lg mb-2">Confirm Deletion</h3>
                <p className="text-slate-300 text-sm mb-6">Permanently delete <strong className="text-white">{pendingDelete.label}</strong>?</p>
                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setPendingDelete(null)} className="px-4 py-2 rounded-lg text-sm font-semibold border border-slate-700 text-slate-300 hover:bg-slate-800">Cancel</button>
                  <button type="button" onClick={confirmDelete} className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-600 text-white hover:bg-rose-500">Delete</button>
                </div>
              </div>
            </div>
          )}
          {activeView === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard 
                  icon={<MessageSquare className="text-brand-cyan" />} 
                  label="Contacts" 
                  value={leads.filter(l => l.type === 'contact').length} 
                  trend="+12%" 
                  trendUp={true}
                />
                <StatCard 
                  icon={<CalendarIcon className="text-purple-400" />} 
                  label="Bookings" 
                  value={leads.filter(l => l.type === 'booking').length} 
                  trend="+5%" 
                  trendUp={true}
                />
                <StatCard 
                  icon={<Mail className="text-emerald-400" />} 
                  label="Subscribers" 
                  value={leads.filter(l => l.type === 'subscriber').length} 
                  trend="-2%" 
                  trendUp={false}
                />
                <StatCard 
                  icon={<FileText className="text-blue-400" />} 
                  label="Total Posts" 
                  value={posts.length} 
                  trend="+1" 
                  trendUp={true}
                />
              </div>
              
              {/* Charts Row */}
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Growth Chart */}
                <div className="lg:col-span-2 bg-brand-navy p-6 rounded-2xl border border-slate-800 shadow-xl">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-white font-bold">Growth Performance</h3>
                      <p className="text-xs text-slate-500 mt-1">Lead generation vs Website traffic (Weekly)</p>
                    </div>
                    <select className="bg-slate-900 border border-slate-800 text-xs text-slate-400 rounded-lg px-3 py-1.5 outline-none focus:border-brand-blue">
                      <option>Last 7 Days</option>
                      <option>Last 30 Days</option>
                    </select>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData}>
                        <defs>
                          <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          stroke="#64748b" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                          dy={10}
                        />
                        <YAxis 
                          stroke="#64748b" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                          tickFormatter={(value) => `${value}`}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                          itemStyle={{ color: '#f8fafc' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="leads" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorLeads)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Service Distribution */}
                <div className="bg-brand-navy p-6 rounded-2xl border border-slate-800 shadow-xl">
                  <h3 className="text-white font-bold mb-8">Service Interest</h3>
                  <div className="h-[220px] w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={serviceDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {serviceDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-black text-white">100%</span>
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Inbound</span>
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    {serviceDistribution.map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                          <span className="text-xs text-slate-400">{item.name}</span>
                        </div>
                        <span className="text-xs font-bold text-white">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-brand-navy p-6 rounded-2xl border border-slate-800 shadow-xl">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-white font-bold">Recent Activity</h3>
                    <button onClick={() => setActiveView('leads')} className="text-xs text-brand-blue hover:underline font-bold">View All</button>
                  </div>
                  <div className="space-y-4">
                    {leads.slice(0, 5).map(lead => (
                      <div key={`${lead.type}-${lead.id}`} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0 group">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-110 ${lead.type === 'booking' ? 'bg-purple-500/10 text-purple-400' : lead.type === 'subscriber' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-brand-cyan/10 text-brand-cyan'}`}>
                            {lead.type === 'booking' ? <CalendarIcon size={18} /> : lead.type === 'subscriber' ? <Mail size={18} /> : <MessageSquare size={18} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{lead.name || lead.email}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-2">
                              <span className="capitalize">{lead.type}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                              <span>{lead.service || 'General Enquiry'}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-400 font-medium">{new Date(lead.created_at).toLocaleDateString()}</p>
                          <p className="text-[10px] text-slate-600 uppercase font-bold tracking-tighter">Processed</p>
                        </div>
                      </div>
                    ))}
                    {leads.length === 0 && (
                      <div className="py-12 text-center">
                        <Activity size={40} className="text-slate-800 mx-auto mb-4" />
                        <p className="text-slate-500 text-sm">No recent activity found.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-4">
                  <div className="bg-brand-navy p-6 rounded-2xl border border-slate-800 shadow-xl">
                    <h3 className="text-white font-bold mb-6">Quick Actions</h3>
                    <div className="grid grid-cols-1 gap-3">
                      <QuickActionBtn onClick={() => setActiveView('create')} icon={<Plus size={18} />} label="New Blog Post" color="bg-brand-blue" />
                      <QuickActionBtn onClick={() => setActiveView('leads')} icon={<Users size={18} />} label="Review Leads" color="bg-brand-cyan" />
                      <Link to="/" className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all group w-full">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-white">
                            <ExternalLink size={18} />
                          </div>
                          <span className="text-sm font-bold text-slate-300 group-hover:text-white">View Live Site</span>
                        </div>
                        <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-brand-blue to-brand-cyan p-6 rounded-2xl shadow-xl text-white relative overflow-hidden group">
                    <div className="relative z-10">
                      <h4 className="font-black text-lg mb-2">Need Support?</h4>
                      <p className="text-white/80 text-xs leading-relaxed mb-4">Our engineering team is available for technical assistance.</p>
                      <Link to="/contact" className="inline-block bg-white text-brand-navy px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest hover:bg-brand-navy hover:text-white transition-all">
                        Contact Team
                      </Link>
                    </div>
                    <Database size={120} className="absolute -bottom-10 -right-10 text-white/10 group-hover:scale-110 transition-transform duration-500" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'media' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white">Media Library</h1>
                  <p className="text-slate-400 mt-1 text-sm">Upload JPG, PNG, or WebP assets (max 5 MB).</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                  />
                  <Button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2" disabled={isUploading}>
                    {isUploading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
                    Upload Image
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {mediaFiles.map((file, idx) => (
                  <div key={idx} className="bg-brand-navy rounded-2xl border border-slate-800 overflow-hidden group relative shadow-xl">
                    <div className="aspect-square w-full bg-slate-900 flex items-center justify-center overflow-hidden">
                      <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-bold text-white truncate">{file.name}</p>
                      <p className="text-[10px] text-slate-500 mt-1">{file.date}</p>
                    </div>
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.origin + file.url);
                          showNotice('success', 'Media URL copied to clipboard.');
                        }}
                        className="bg-white text-brand-navy px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-brand-blue hover:text-white transition-all"
                      >
                        Copy URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaFiles(mediaFiles.filter((_, i) => i !== idx))}
                        className="text-rose-400 text-[10px] font-bold uppercase hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                {mediaFiles.length === 0 && (
                  <div className="col-span-full py-24 text-center border-2 border-dashed border-slate-800 rounded-3xl">
                    <ImageIcon size={48} className="text-slate-800 mx-auto mb-4" />
                    <p className="text-slate-500">Your media library is empty.</p>
                    <button onClick={() => fileInputRef.current?.click()} className="text-brand-blue font-bold mt-2 hover:underline">Upload your first asset</button>
                  </div>
                )}
              </div>
            </div>
          )}
          {activeView === 'leads' && (
            <div className="space-y-6">
              <div className="bg-brand-navy rounded-2xl border border-slate-800 overflow-x-auto shadow-xl">
                <table className="w-full min-w-[640px] text-left">
                  <thead className="bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-800">
                    <tr><th className="px-6 py-4">Lead Source</th><th className="px-6 py-4">Type</th><th className="px-6 py-4">Details</th><th className="px-6 py-4">Date</th><th className="px-6 py-4 text-right">Action</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {leads.map((lead) => (
                      <tr key={`${lead.type}-${lead.id}`} className="hover:bg-slate-900/30 transition-colors">
                        <td className="px-6 py-5">
                          <p className="font-bold text-white">{lead.name}</p>
                          <p className="text-xs text-slate-500">{lead.email}</p>
                        </td>
                        <td className="px-6 py-5">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${lead.type === 'booking' ? 'border-purple-500/30 text-purple-400' : lead.type === 'subscriber' ? 'border-emerald-500/30 text-emerald-400' : 'border-brand-cyan/30 text-brand-cyan'}`}>
                            {lead.type}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-sm text-slate-400">
                          {lead.type === 'booking' ? `${lead.service} @ ${lead.booking_time} on ${lead.booking_date}` : lead.message?.substring(0, 40) + '...'}
                        </td>
                        <td className="px-6 py-5 text-sm text-slate-500">{new Date(lead.created_at).toLocaleDateString()}</td>
                        <td className="px-6 py-5 text-right">
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ type: 'lead', leadType: lead.type, id: lead.id, label: `${lead.type}: ${lead.name || lead.email}` })}
                            className="text-rose-500 p-2 hover:bg-rose-500/10 rounded-lg"
                            aria-label="Delete enquiry"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ... Other views (all-posts, create) follow existing pattern ... */}
          {activeView === 'all-posts' && (
            <div className="space-y-6">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <h1 className="text-xl sm:text-2xl font-bold text-white">Post Management</h1>
                <Button onClick={() => {
                  setCurrentPost({ title: '', excerpt: '', content: '', author: 'OptiScale Team', category: 'Web Design', image: '', status: 'published', scheduled_at: '', date: new Date().toISOString().split('T')[0] });
                  setActiveView('create');
                }} className="flex items-center gap-2"><Plus size={18} /> New Article</Button>
              </div>
              <div className="bg-brand-navy rounded-2xl border border-slate-800 overflow-x-auto shadow-xl">
                <table className="w-full min-w-[520px] text-left">
                  <thead className="bg-slate-900/50 text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-800">
                    <tr><th className="px-6 py-4">Title</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Date</th><th className="px-6 py-4 text-right">Actions</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {posts.map(post => (
                      <tr key={post.id} className="hover:bg-slate-900/30 transition-colors">
                        <td className="px-6 py-5 font-bold text-white">{post.title}</td>
                        <td className="px-6 py-5">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${post.status === 'published' ? 'border-emerald-500/30 text-emerald-400' : 'border-slate-500/30 text-slate-500'}`}>
                            {post.status}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-sm text-slate-500">{post.date}</td>
                        <td className="px-6 py-5 text-right flex justify-end gap-2">
                          <button onClick={() => { setCurrentPost(post); setActiveView('create'); }} className="text-brand-blue p-2 hover:bg-brand-blue/10 rounded-lg"><Edit size={16}/></button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete({ type: 'post', id: post.id || '', label: `post "${post.title}"` })}
                            className="text-rose-500 p-2 hover:bg-rose-500/10 rounded-lg"
                            aria-label="Delete post"
                          >
                            <Trash2 size={16}/>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeView === 'create' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-white">{currentPost.id ? 'Edit Article' : 'Craft New Article'}</h1>
                  <p className="text-slate-400 mt-1 text-sm">Publish high-performance insights to your audience.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button 
                    onClick={() => setActiveView('all-posts')}
                    className="px-5 py-2.5 rounded-xl border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-all font-bold text-sm"
                  >
                    Discard
                  </button>
                  <Button onClick={(e) => handleSave(e)} className="flex items-center gap-2">
                    {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                    {currentPost.id ? 'Update Post' : 'Publish Now'}
                  </Button>
                </div>
              </div>

              <form onSubmit={handleSave} className="grid lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-brand-navy p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Article Headline</label>
                      <input 
                        type="text"
                        placeholder="Enter a compelling title..."
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-6 py-4 text-xl font-bold text-white focus:border-brand-blue outline-none transition-all"
                        value={currentPost.title}
                        onChange={e => setCurrentPost({...currentPost, title: e.target.value})}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Short Excerpt</label>
                      <textarea 
                        placeholder="A brief summary for the blog listing page..."
                        rows={3}
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-6 py-4 text-slate-300 focus:border-brand-blue outline-none transition-all resize-none"
                        value={currentPost.excerpt}
                        onChange={e => setCurrentPost({...currentPost, excerpt: e.target.value})}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-3">Article Content (Markdown Supported)</label>
                      <textarea 
                        placeholder="Write your masterpiece here..."
                        rows={15}
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-6 py-4 text-slate-300 focus:border-brand-blue outline-none transition-all font-mono text-sm leading-relaxed"
                        value={currentPost.content}
                        onChange={e => setCurrentPost({...currentPost, content: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Sidebar Settings */}
                <div className="space-y-6">
                  <div className="bg-brand-navy p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
                    <h3 className="text-white font-bold flex items-center gap-2 border-b border-slate-800 pb-4 mb-2">
                      <Info size={18} className="text-brand-blue" /> Post Settings
                    </h3>
                    
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Category</label>
                      <select 
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-2 text-sm text-white focus:border-brand-blue outline-none"
                        value={currentPost.category}
                        onChange={e => setCurrentPost({...currentPost, category: e.target.value})}
                      >
                        <option>Web Design</option>
                        <option>AI Automation</option>
                        <option>Digital Marketing</option>
                        <option>Case Study</option>
                        <option>Company News</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Author Name</label>
                      <input 
                        type="text"
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-2 text-sm text-white focus:border-brand-blue outline-none"
                        value={currentPost.author}
                        onChange={e => setCurrentPost({...currentPost, author: e.target.value})}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Publication Date</label>
                      <input 
                        type="date"
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-2 text-sm text-white focus:border-brand-blue outline-none"
                        value={currentPost.date}
                        onChange={e => setCurrentPost({...currentPost, date: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="bg-brand-navy p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
                    <h3 className="text-white font-bold flex items-center gap-2 border-b border-slate-800 pb-4 mb-2">
                      <ImageIcon size={18} className="text-brand-cyan" /> Featured Image
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="aspect-video w-full bg-slate-900 rounded-xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center overflow-hidden group relative">
                        {currentPost.image ? (
                          <>
                            <img src={currentPost.image} alt="Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button onClick={() => setCurrentPost({...currentPost, image: ''})} className="text-white bg-rose-500 p-2 rounded-full"><X size={20}/></button>
                            </div>
                          </>
                        ) : (
                          <div className="text-center p-6">
                            <ImagePlus size={32} className="text-slate-700 mx-auto mb-2" />
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">No Image Selected</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 gap-3">
                        <input
                          type="file"
                          ref={fileInputRef}
                          className="hidden"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleFileUpload}
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-3 rounded-xl border border-slate-800 bg-slate-900/50 text-slate-300 text-xs font-bold flex items-center justify-center gap-2 hover:border-brand-blue hover:text-white transition-all"
                        >
                          {isUploading ? <Loader2 className="animate-spin" size={14} /> : <Upload size={14} />}
                          Upload from Computer
                        </button>

                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <ExternalLink size={12} className="text-slate-600" />
                          </div>
                          <input
                            type="text"
                            placeholder="Or paste https:// image URL..."
                            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-xs text-white focus:border-brand-blue outline-none transition-all"
                            value={currentPost.image}
                            onChange={e => setCurrentPost({...currentPost, image: e.target.value})}
                          />
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500">JPG, PNG, or WebP up to 5 MB. Stored safely with script execution disabled.</p>
                    </div>
                  </div>

                  <div className="bg-brand-navy p-8 rounded-3xl border border-slate-800 shadow-xl">
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-xs font-bold text-white uppercase tracking-widest">Visibility</span>
                      <div className={`px-2 py-1 rounded text-[10px] font-black uppercase ${currentPost.status === 'published' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'}`}>
                        {currentPost.status}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        type="button"
                        onClick={() => setCurrentPost({...currentPost, status: 'draft'})}
                        className={`py-2 rounded-lg text-xs font-bold border transition-all ${currentPost.status === 'draft' ? 'bg-slate-700 border-slate-600 text-white' : 'border-slate-800 text-slate-500 hover:border-slate-700'}`}
                      >
                        Draft
                      </button>
                      <button 
                        type="button"
                        onClick={() => setCurrentPost({...currentPost, status: 'published'})}
                        className={`py-2 rounded-lg text-xs font-bold border transition-all ${currentPost.status === 'published' ? 'bg-brand-blue border-brand-blue text-white' : 'border-slate-800 text-slate-500 hover:border-brand-blue'}`}
                      >
                        Publish
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const StatCard: React.FC<{icon: any, label: string, value: number, trend?: string, trendUp?: boolean}> = ({ icon, label, value, trend, trendUp }) => (
  <div className="bg-brand-navy p-6 rounded-2xl border border-slate-800 shadow-xl hover:border-slate-700 transition-colors group">
    <div className="flex items-center justify-between mb-4">
      <div className="p-2 bg-slate-800/50 rounded-lg group-hover:scale-110 transition-transform">{icon}</div>
      {trend && (
        <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full ${trendUp ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
          {trendUp ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {trend}
        </div>
      )}
    </div>
    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest">{label}</h4>
    <p className="text-3xl font-black text-white mt-1">{value}</p>
  </div>
);

const QuickActionBtn: React.FC<{onClick: () => void, icon: any, label: string, color: string}> = ({ onClick, icon, label, color }) => (
  <button 
    onClick={onClick}
    className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all group w-full"
  >
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center text-white`}>
        {icon}
      </div>
      <span className="text-sm font-bold text-slate-300 group-hover:text-white">{label}</span>
    </div>
    <ChevronRight size={16} className="text-slate-600 group-hover:text-white transition-transform group-hover:translate-x-1" />
  </button>
);

const SidebarLink: React.FC<{active: boolean, onClick: () => void, icon: any, label: string}> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all font-medium ${active ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/20' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
    {icon} <span>{label}</span>
  </button>
);
