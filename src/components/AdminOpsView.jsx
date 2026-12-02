import React, { useState } from 'react';
import { Users, Shield, RefreshCw, Bot } from 'lucide-react';
import DataStatusView from './DataStatusView';
import UsersView from './UsersView';
import AuditLogView from './AuditLogView';
import CrawlerView from './CrawlerView';

export default function AdminOpsView({ auditLogs, onLogActivity }) {
  const [subTab, setSubTab] = useState('data-status');

  const TABS = [
    { id: 'data-status', label: 'Status Penarikan Data', icon: RefreshCw },
    { id: 'users', label: 'Manajemen Pengguna', icon: Users },
    { id: 'audit', label: 'Aktivitas & Audit Log', icon: Shield },
    { id: 'crawlers', label: 'Manajemen Crawler', icon: Bot },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-tab Underline Bar (Visually distinct from Top Main Pill Nav) */}
      <div className="flex flex-wrap items-center gap-1 border-b border-white/[0.08]">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`relative inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium transition cursor-pointer ${
                active
                  ? 'text-[#C4B5FD]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#7C5CFC]' : 'text-zinc-500'}`} />
              <span>{t.label}</span>
              {active && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-[#7C5CFC]" />
              )}
            </button>
          );
        })}
      </div>

      {subTab === 'data-status' && <DataStatusView onLogActivity={onLogActivity} />}
      {subTab === 'users' && <UsersView onLogActivity={onLogActivity} />}
      {subTab === 'audit' && <AuditLogView logs={auditLogs} />}
      {subTab === 'crawlers' && <CrawlerView onLogActivity={onLogActivity} />}
    </div>
  );
}
