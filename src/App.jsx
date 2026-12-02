import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import TopicsView from './components/TopicsView';
import ResultsView from './components/ResultsView';
import AdminOpsView from './components/AdminOpsView';
import { AUDIT_LOGS } from './data/mockData';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(true);
  const [role, setRole] = useState('Admin');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [auditLogs, setAuditLogs] = useState(AUDIT_LOGS);

  const logActivity = (category, actionLabel, detail) => {
    const userName =
      role === 'Admin' ? 'Arman Hakim' : role === 'Analyst' ? 'Nadia Safira' : 'Budi Pratama';
    setAuditLogs((prev) => [
      {
        id: `al-${Date.now()}`,
        time: 'Just now (02 Dec 2026)',
        user: userName,
        role,
        category,
        actionLabel,
        detail,
      },
      ...prev,
    ]);
  };

  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', show: true },
    { id: 'topics', label: 'Monitored Topics', show: role === 'Admin' || role === 'Analyst' },
    { id: 'results', label: 'Monitoring Results', show: true },
    { id: 'ops', label: 'Operations', show: role === 'Admin' },
  ].filter((t) => t.show);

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
        {/* Top Floating Pill Navigation Bar (Tanpa icon search & icon notifikasi) */}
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

          {/* Right: Active User Badge + Logout */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#14141B] px-3 py-1.5 text-[11px]">
              <span className="h-2 w-2 rounded-full bg-[#B4F056]" />
              <span className="font-medium text-white">
                {role === 'Admin' ? 'Arman Hakim' : role === 'Analyst' ? 'Nadia Safira' : 'Budi Pratama'}
              </span>
              <span className="text-zinc-500">· {role}</span>
            </div>

            <button
              onClick={() => setLoggedIn(false)}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-[#14141B] text-zinc-400 hover:text-rose-400 hover:border-rose-400/30 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Page Content */}
        <main>
          {activeTab === 'dashboard' && <DashboardView onLogActivity={logActivity} />}
          {activeTab === 'topics' && <TopicsView role={role} onLogActivity={logActivity} />}
          {activeTab === 'results' && <ResultsView role={role} onLogActivity={logActivity} />}
          {activeTab === 'ops' && role === 'Admin' && (
            <AdminOpsView auditLogs={auditLogs} onLogActivity={logActivity} />
          )}
        </main>
      </div>
    </div>
  );
}
