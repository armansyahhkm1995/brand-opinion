import React, { useState } from 'react';
import {
  Bell,
  Users,
  Shield,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  UserPlus,
} from 'lucide-react';
import { AUDIT_LOGS, INITIAL_USERS, ALERT_RULES } from '../data/mockData';
import DataStatusView from './DataStatusView';

export default function AdminOpsView({ role }) {
  const isAdmin = role === 'Admin';
  const [subTab, setSubTab] = useState(isAdmin ? 'data-status' : 'alerts');
  const [users, setUsers] = useState(INITIAL_USERS);

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u
      )
    );
  };

  const TABS = [
    { id: 'data-status', label: 'Status Penarikan Data', icon: RefreshCw, show: isAdmin },
    { id: 'alerts', label: 'Notifikasi & Alert', icon: Bell, show: true },
    { id: 'users', label: 'Manajemen Pengguna', icon: Users, show: isAdmin },
    { id: 'audit', label: 'Aktivitas & Audit Log', icon: Shield, show: isAdmin },
  ].filter((t) => t.show);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight text-white">
            Operations <span className="text-zinc-500">&amp; Governance</span>
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Status penarikan data crawler, aturan alert, manajemen pengguna, dan audit log.
          </p>
        </div>

        {/* Sub-tab Pill Bar */}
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

      {/* 1. Status Penarikan Data (Khusus Admin) */}
      {subTab === 'data-status' && isAdmin && <DataStatusView />}

      {/* 2. Notifikasi & Aturan Alert */}
      {subTab === 'alerts' && (
        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 space-y-4">
          <div className="text-sm font-medium text-white">Aturan &amp; Riwayat Alert</div>
          <div className="divide-y divide-white/[0.06]">
            {ALERT_RULES.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs">
                <div>
                  <div className="flex items-center gap-2 font-semibold text-white">
                    {a.status === 'Triggered' ? (
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#B4F056]" />
                    )}
                    {a.name}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Isu: {a.issue} · Kondisi: <span className="font-mono-num text-zinc-300">{a.condition}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-zinc-500">{a.lastFired}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                      a.status === 'Triggered' ? 'bg-rose-500/15 text-rose-300' : 'bg-[#1A1A23] text-zinc-300'
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Manajemen Pengguna */}
      {subTab === 'users' && isAdmin && (
        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-white">Pengguna &amp; Hak Akses Isu</span>
            <button className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#09090D] cursor-pointer">
              <UserPlus className="h-3.5 w-3.5" /> Tambah Pengguna
            </button>
          </div>
          <div className="divide-y divide-white/[0.06] text-xs">
            {users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-medium text-white">{u.name}</div>
                  <div className="text-[11px] text-zinc-500">{u.email}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-white/10 bg-[#1A1A23] px-2.5 py-0.5 text-[11px] text-zinc-200">
                    {u.role}
                  </span>
                  <span className="text-[11px] text-zinc-400">{u.access}</span>
                  <button
                    onClick={() => toggleUserStatus(u.id)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium cursor-pointer ${
                      u.status === 'Active'
                        ? 'bg-[#B4F056]/15 text-[#B4F056]'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {u.status}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Aktivitas Pengguna / Audit Log */}
      {subTab === 'audit' && isAdmin && (
        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 space-y-4">
          <div className="text-sm font-medium text-white">Audit Log Sistem</div>
          <div className="divide-y divide-white/[0.06] text-xs">
            {AUDIT_LOGS.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="font-medium text-white">
                    {a.user} <span className="text-zinc-500">({a.role})</span> ·{' '}
                    <span className="text-[#C4B5FD]">{a.action}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    {a.target} — {a.detail}
                  </div>
                </div>
                <span className="font-mono-num text-[11px] text-zinc-500">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
