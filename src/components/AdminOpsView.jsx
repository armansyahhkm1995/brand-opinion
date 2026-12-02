import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Users,
  Shield,
  RefreshCw,
  Play,
  CheckCircle2,
  AlertTriangle,
  UserPlus,
} from 'lucide-react';
import { CRAWL_LOGS, AUDIT_LOGS, INITIAL_USERS, ALERT_RULES } from '../data/mockData';

export default function AdminOpsView({ role }) {
  const isAdmin = role === 'Admin';
  const [subTab, setSubTab] = useState(isAdmin ? 'crawler' : 'alerts');
  const [logs, setLogs] = useState(CRAWL_LOGS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [crawling, setCrawling] = useState(false);

  const runManualCrawl = () => {
    setCrawling(true);
    setTimeout(() => {
      setLogs((prev) => [
        {
          id: `cl-${Date.now()}`,
          time: 'Baru saja',
          platform: 'Threads',
          issue: 'QRIS Payment Timeout',
          status: 'Success',
          posts: 38,
          note: 'Crawl manual oleh Admin · selesai',
        },
        ...prev,
      ]);
      setCrawling(false);
    }, 800);
  };

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u
      )
    );
  };

  const TABS = [
    { id: 'crawler', label: 'Crawler & Status Data', icon: RefreshCw, show: role === 'Admin' || role === 'Analyst' },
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
            Status penarikan data, manajemen crawler, aturan alert, pengguna, dan audit log.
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

      {/* 1. Crawler & Status Penarikan Data (SMA-23, SMA-24) */}
      {subTab === 'crawler' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { name: 'Threads Crawler', status: 'Online (Data Asli 2026)', last: '42 detik lalu', ok: true },
              { name: 'X / Twitter Crawler', status: 'Mode Contoh (Aktif 2027)', last: 'Sample feed', ok: false },
              { name: 'Instagram Crawler', status: 'Mode Contoh (Aktif 2027)', last: 'Sample feed', ok: false },
            ].map((c) => (
              <div key={c.name} className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{c.name}</span>
                  <span
                    className={`h-2 w-2 rounded-full ${c.ok ? 'bg-[#B4F056]' : 'bg-[#7C5CFC]'}`}
                  />
                </div>
                <div className="text-xs text-zinc-400">{c.status}</div>
                <div className="font-mono-num text-[11px] text-zinc-500">Terakhir: {c.last}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <Activity className="h-4 w-4 text-[#7C5CFC]" />
                <span>Log Penarikan Data</span>
              </div>
              {isAdmin && (
                <button
                  onClick={runManualCrawl}
                  disabled={crawling}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
                >
                  <Play className="h-3 w-3" />
                  {crawling ? 'Menarik data...' : 'Jalankan Crawl Manual'}
                </button>
              )}
            </div>

            <div className="divide-y divide-white/[0.06] text-xs">
              {logs.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="font-medium text-white">
                      {l.platform} · <span className="text-zinc-400">{l.issue}</span>
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{l.note}</div>
                  </div>
                  <div className="flex items-center gap-3 font-mono-num">
                    <span className="text-zinc-400">{l.posts} post</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                        l.status === 'Success'
                          ? 'bg-[#B4F056]/15 text-[#B4F056]'
                          : l.status === 'Failed'
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-[#7C5CFC]/15 text-[#C4B5FD]'
                      }`}
                    >
                      {l.status}
                    </span>
                    <span className="text-[11px] text-zinc-500">{l.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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

      {/* 3. Manajemen Pengguna (SMA-03, SMA-05) */}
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

      {/* 4. Aktivitas Pengguna / Audit Log (SMA-04) */}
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
