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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight text-white">
            Operations <span className="text-zinc-500">&amp; Governance</span>
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Status penarikan data crawler, manajemen pengguna, serta riwayat aktivitas &amp; audit log.
          </p>
        </div>

        {/* Sub-tab Pill Bar (Tanpa Notifikasi & Alert) */}
        <div className="flex flex-wrap gap-1 rounded-full border border-white/[0.07] bg-[#121218] p-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active ? 'bg-white text-[#09090D] font-semibold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'data-status' && <DataStatusView onLogActivity={onLogActivity} />}
      {subTab === 'users' && <UsersView onLogActivity={onLogActivity} />}
      {subTab === 'audit' && <AuditLogView logs={auditLogs} />}
      {subTab === 'crawlers' && <CrawlerView onLogActivity={onLogActivity} />}
    </div>
  );
}
