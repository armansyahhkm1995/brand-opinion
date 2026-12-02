import React, { useState, useEffect } from 'react';
import { Search, Mail, Command, LogOut } from 'lucide-react';
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import TopicsView from './components/TopicsView';
import ResultsView from './components/ResultsView';
import DataStatusView from './components/DataStatusView';
import ReportsView from './components/ReportsView';
import AdminOpsView from './components/AdminOpsView';
import StyleGuideView from './components/StyleGuideView';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(true);
  const [role, setRole] = useState('Admin');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [cmdOpen, setCmdOpen] = useState(false);

  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', show: true },
    { id: 'topics', label: 'Topik Pantauan', show: role === 'Admin' || role === 'Analyst' },
    { id: 'results', label: 'Hasil Pantauan', show: true },
    { id: 'data-status', label: 'Status Penarikan Data', show: role === 'Admin' },
    { id: 'reports', label: 'Laporan', show: true },
    { id: 'ops', label: 'Operations', show: true },
    { id: 'style-guide', label: 'Style Guide', show: true },
  ].filter((t) => t.show);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === 'Escape') setCmdOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!loggedIn) {
    return (
      <LoginView
        onLogin={(chosenRole) => {
          setRole(chosenRole);
          setActiveTab('dashboard');
          setLoggedIn(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#09090D] text-white">
      <div className="mx-auto max-w-[1280px] px-6 py-5">
        {/* Top Floating Pill Navigation Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-8">
          {/* Left: Gradient Orb Logo + Brand Opinion */}
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-[#5B3CC4] via-[#8B6FFF] to-[#E4E4E7] shadow-[0_0_20px_rgba(124,92,252,0.45)]" />
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              Brand Opinion
            </span>
          </div>

          {/* Center: Dark Pill Nav Container */}
          <nav className="flex flex-wrap items-center gap-1 rounded-full border border-white/[0.06] bg-[#14141B] p-1">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-white text-[#09090D] font-semibold shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Role Switcher + Search + Alerts + Logout */}
          <div className="flex items-center gap-2">
            <select
              aria-label="Switch demo role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                if (e.target.value === 'Executive' && activeTab === 'topics') {
                  setActiveTab('dashboard');
                }
                if (e.target.value !== 'Admin' && activeTab === 'data-status') {
                  setActiveTab('dashboard');
                }
              }}
              className="rounded-full border border-white/[0.08] bg-[#14141B] px-3 py-1.5 text-[11px] font-medium text-zinc-300 outline-none hover:border-white/20 cursor-pointer"
            >
              <option value="Admin">Role: Admin</option>
              <option value="Analyst">Role: Analyst</option>
              <option value="Executive">Role: Executive</option>
            </select>

            <button
              onClick={() => setCmdOpen(true)}
              title="Search (⌘K)"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#14141B] text-zinc-400 hover:text-white hover:border-white/20 transition cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              onClick={() => setActiveTab('ops')}
              title="Notifikasi & Alert"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#14141B] text-zinc-400 hover:text-white hover:border-white/20 transition cursor-pointer"
            >
              <Mail className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#B4F056]" />
            </button>

            <button
              onClick={() => setLoggedIn(false)}
              title="Keluar (Lihat Halaman Login)"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#14141B] text-zinc-400 hover:text-rose-400 hover:border-rose-400/30 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Page Content */}
        <main>
          {activeTab === 'dashboard' && (
            <DashboardView onOpenStyleGuide={() => setActiveTab('style-guide')} />
          )}
          {activeTab === 'topics' && <TopicsView role={role} />}
          {activeTab === 'results' && <ResultsView role={role} />}
          {activeTab === 'data-status' && role === 'Admin' && <DataStatusView />}
          {activeTab === 'reports' && <ReportsView role={role} />}
          {activeTab === 'ops' && <AdminOpsView role={role} />}
          {activeTab === 'style-guide' && <StyleGuideView />}
        </main>
      </div>

      {/* Command Search Modal (⌘K) */}
      {cmdOpen && (
        <div
          onClick={() => setCmdOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-24 px-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#121218] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 py-3">
              <Command className="h-4 w-4 text-[#7C5CFC]" />
              <input
                autoFocus
                placeholder="Pindah halaman cepat..."
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-zinc-500"
              />
              <button
                onClick={() => setCmdOpen(false)}
                className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-400 cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="p-2 text-xs">
              {navTabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id);
                    setCmdOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-zinc-300 hover:bg-white/[0.06] hover:text-white cursor-pointer"
                >
                  <span>{t.label}</span>
                  <span className="text-[10px] text-zinc-500">Halaman</span>
                </button>
              ))}
              <button
                onClick={() => {
                  setCmdOpen(false);
                  setLoggedIn(false);
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <span>Buka Halaman Login</span>
                <span className="text-[10px] text-zinc-500">Auth</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
