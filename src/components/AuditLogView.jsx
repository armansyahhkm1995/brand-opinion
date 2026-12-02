import React, { useState } from 'react';
import {
  Search,
  Download,
  RotateCcw,
  Plus,
  Pencil,
  Ban,
  FileDown,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';

const ACTION_BADGE = {
  Add: {
    icon: Plus,
    pill: 'border-[#B4F056]/30 bg-[#B4F056]/15 text-[#B4F056]',
  },
  Update: {
    icon: Pencil,
    pill: 'border-[#7C5CFC]/35 bg-[#7C5CFC]/15 text-[#C4B5FD]',
  },
  Deactivate: {
    icon: Ban,
    pill: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  },
  Download: {
    icon: FileDown,
    pill: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  },
};

export default function AuditLogView({ logs }) {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('7d');
  const [toast, setToast] = useState(null);

  const filtered = logs.filter((log) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      log.user.toLowerCase().includes(q) ||
      log.detail.toLowerCase().includes(q) ||
      log.actionLabel.toLowerCase().includes(q);
    const matchAction = actionFilter === 'all' || log.category === actionFilter;
    const matchTime =
      timeFilter === '7d' ||
      (timeFilter === 'today' && (log.time.includes('Just now') || log.time.includes('02 Dec'))) ||
      (timeFilter === 'yesterday' && log.time.includes('01 Dec'));
    return matchSearch && matchAction && matchTime;
  });

  const handleDownloadCsv = () => {
    const csv = [
      'user,role,category,action,time,detail',
      ...filtered.map(
        (l) =>
          `"${l.user}","${l.role}","${l.category}","${l.actionLabel}","${l.time}","${l.detail.replace(/"/g, '""')}"`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'brand-opinion-audit-log.csv';
    a.click();
    URL.revokeObjectURL(url);
    setToast('User activity log downloaded as CSV.');
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">User Activity &amp; Audit Log</h2>
          <p className="text-xs text-zinc-400">
            Monitor all user actions and system notifications ({filtered.length} activities recorded).
          </p>
        </div>

        <button
          onClick={handleDownloadCsv}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Download as CSV
        </button>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-2xl border border-[#B4F056]/30 bg-[#B4F056]/10 px-4 py-2.5 text-xs text-[#B4F056]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </span>
          <button onClick={() => setToast(null)} aria-label="Close notification" className="cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121218] p-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs min-w-[220px] flex-1 max-w-sm">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Enter user name here..."
              className="w-full bg-transparent text-white outline-none placeholder:text-zinc-500"
            />
          </div>

          <select
            aria-label="Filter action"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">All actions</option>
            <option value="Add">Add</option>
            <option value="Update">Update</option>
            <option value="Deactivate">Deactivate</option>
            <option value="Download">Download</option>
          </select>

          <select
            aria-label="Filter activity time"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 days</option>
          </select>
        </div>

        <button
          onClick={() => {
            setSearch('');
            setActionFilter('all');
            setTimeFilter('7d');
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Clear Filters
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-white/[0.07] bg-[#121218] p-10 text-center text-xs text-zinc-500">
            No user activities match your filter.
          </div>
        ) : (
          filtered.map((log) => {
            const cfg = ACTION_BADGE[log.category] || ACTION_BADGE.Update;
            const Icon = cfg.icon;
            return (
              <div
                key={log.id}
                className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4 flex flex-col justify-between gap-3 hover:border-white/15 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-white">{log.user}</div>
                    <div className="text-[11px] text-zinc-500">{log.role}</div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium shrink-0 ${cfg.pill}`}
                  >
                    <Icon className="h-3 w-3" />
                    {log.actionLabel}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-zinc-300">{log.detail}</p>

                <div className="flex items-center gap-1.5 border-t border-white/[0.06] pt-2.5 text-[11px] text-zinc-500 font-mono-num">
                  <Clock className="h-3 w-3" />
                  <span>{log.time}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
