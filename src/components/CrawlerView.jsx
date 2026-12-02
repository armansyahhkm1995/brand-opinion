import React, { useState } from 'react';
import {
  Plus,
  Search,
  RotateCcw,
  Pencil,
  Trash2,
  Power,
  KeyRound,
  X,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

const INITIAL_CRAWLERS = [
  {
    id: 'CRW-01',
    platform: 'Threads',
    account: '@bo_crawler_threads_01',
    status: 'Active',
    sessionValid: true,
    lastLogin: '02 Dec 2026, 08:15',
    note: 'Authenticated session · running normally',
  },
  {
    id: 'CRW-02',
    platform: 'Instagram',
    account: '@bo_crawler_ig_01',
    status: 'Login Required',
    sessionValid: false,
    lastLogin: '30 Nov 2026, 14:20',
    note: 'Challenge detected · assist manual login to avoid bot detection',
  },
  {
    id: 'CRW-03',
    platform: 'X / Twitter',
    account: '@bo_crawler_x_01',
    status: 'Active',
    sessionValid: true,
    lastLogin: '01 Dec 2026, 19:00',
    note: 'Authenticated session · 2027 sample mode',
  },
  {
    id: 'CRW-04',
    platform: 'Threads',
    account: '@bo_crawler_threads_02',
    status: 'Inactive',
    sessionValid: true,
    lastLogin: '29 Nov 2026, 10:00',
    note: 'Temporarily deactivated by Admin',
  },
];

const STATUS_STYLE = {
  Active: 'bg-[#B4F056]/15 text-[#B4F056]',
  'Login Required': 'bg-amber-500/15 text-amber-300',
  Inactive: 'bg-rose-500/15 text-rose-400',
};

export default function CrawlerView({ onLogActivity }) {
  const [crawlers, setCrawlers] = useState(INITIAL_CRAWLERS);
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editing, setEditing] = useState(null);
  const [loginTarget, setLoginTarget] = useState(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const filtered = crawlers.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q || c.id.toLowerCase().includes(q) || c.account.toLowerCase().includes(q);
    const matchPlat = platformFilter === 'all' || c.platform === platformFilter;
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchPlat && matchStatus;
  });

  const openNewCrawler = () => {
    setEditing({
      id: `CRW-0${crawlers.length + 1}`,
      platform: 'Threads',
      account: '',
      status: 'Login Required',
      sessionValid: false,
      lastLogin: 'Not logged in',
      note: 'New account · please assist login first',
      isNew: true,
    });
  };

  const handleSaveCrawler = (e) => {
    e.preventDefault();
    if (!editing.account.trim()) return;
    const { isNew, ...clean } = editing;
    setCrawlers((prev) => {
      const exists = prev.some((c) => c.id === clean.id);
      if (exists) return prev.map((c) => (c.id === clean.id ? clean : c));
      return [clean, ...prev];
    });
    setEditing(null);
    const msg = isNew
      ? `Added new crawler ${clean.id} (${clean.platform} · ${clean.account}).`
      : `Updated crawler ${clean.id} (${clean.account}).`;
    showToast(msg);
    onLogActivity?.(isNew ? 'Add' : 'Update', isNew ? 'Add crawler' : 'Update crawler', msg);
  };

  const openLoginModal = (crawler) => {
    setLoginTarget(crawler);
    setLoginUsername(crawler.account);
    setLoginPassword('');
  };

  const handleCrawlerLogin = (e) => {
    e.preventDefault();
    if (!loginTarget) return;
    setCrawlers((prev) =>
      prev.map((c) =>
        c.id === loginTarget.id
          ? {
              ...c,
              status: 'Active',
              sessionValid: true,
              lastLogin: 'Just now',
              note: 'Login session refreshed · safe from bot detection',
            }
          : c
      )
    );
    const msg = `Assisted login for crawler ${loginTarget.id} (${loginTarget.platform} · ${loginTarget.account}).`;
    showToast(msg);
    onLogActivity?.('Update', 'Crawler login session', msg);
    setLoginTarget(null);
  };

  const confirmDeactivate = () => {
    if (!deactivateTarget) return;
    const nextStatus = deactivateTarget.status === 'Inactive' ? 'Active' : 'Inactive';
    setCrawlers((prev) =>
      prev.map((c) =>
        c.id === deactivateTarget.id
          ? {
              ...c,
              status: nextStatus,
              note:
                nextStatus === 'Inactive'
                  ? 'Deactivated by Admin'
                  : 'Reactivated by Admin',
            }
          : c
      )
    );
    const msg = `Crawler ${deactivateTarget.id} (${deactivateTarget.account}) set to ${nextStatus}.`;
    showToast(msg);
    onLogActivity?.('Deactivate', 'Crawler status', msg);
    setDeactivateTarget(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setCrawlers((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    const msg = `Deleted crawler ${deleteTarget.id} (${deleteTarget.account}).`;
    showToast(msg);
    onLogActivity?.('Deactivate', 'Delete crawler', msg);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">Crawler Management</h2>
          <p className="text-xs text-zinc-400">
            Manage Brand Opinion crawler accounts and assist login so sessions stay valid and avoid bot flags.
          </p>
        </div>

        <button
          onClick={openNewCrawler}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add New Crawler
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
              placeholder="Search crawler ID or account..."
              className="w-full bg-transparent text-white outline-none placeholder:text-zinc-500"
            />
          </div>

          <select
            aria-label="Filter crawler platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">All platforms</option>
            <option value="Threads">Threads</option>
            <option value="X / Twitter">X / Twitter</option>
            <option value="Instagram">Instagram</option>
          </select>

          <select
            aria-label="Filter crawler status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">All statuses</option>
            <option value="Active">Active</option>
            <option value="Login Required">Login Required</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <button
          onClick={() => {
            setSearch('');
            setPlatformFilter('all');
            setStatusFilter('all');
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
            No crawlers match your filter.
          </div>
        ) : (
          filtered.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between gap-4 hover:border-white/15 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-semibold text-[#C4B5FD]">
                        {c.id}
                      </span>
                      <span className="rounded-full border border-white/10 bg-[#09090D] px-2.5 py-0.5 text-[10px] text-zinc-300">
                        {c.platform}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold text-white">{c.account}</div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium shrink-0 ${
                      STATUS_STYLE[c.status] || STATUS_STYLE.Inactive
                    }`}
                  >
                    {c.status}
                  </span>
                </div>

                <p className="mt-2 text-xs text-zinc-400">{c.note}</p>

                <div className="mt-3 flex items-center gap-2 text-[11px]">
                  {c.sessionValid ? (
                    <span className="inline-flex items-center gap-1 text-[#B4F056]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Valid Login Session
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Needs Manual Login
                    </span>
                  )}
                  <span className="text-zinc-600">·</span>
                  <span className="font-mono-num text-zinc-500">Last login: {c.lastLogin}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                <button
                  onClick={() => openLoginModal(c)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                    c.sessionValid
                      ? 'border border-white/10 bg-[#1A1A23] text-zinc-200 hover:border-[#7C5CFC]'
                      : 'bg-[#7C5CFC] text-white hover:bg-[#6A48F5]'
                  }`}
                >
                  <KeyRound className="h-3 w-3" />
                  Assist Crawler Login
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setEditing({ ...c, isNew: false })}
                    title="Update Crawler"
                    aria-label="Update Crawler"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-[#7C5CFC] hover:text-white transition cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeactivateTarget(c)}
                    title={c.status === 'Inactive' ? 'Activate Crawler' : 'Deactivate Crawler'}
                    aria-label={c.status === 'Inactive' ? 'Activate Crawler' : 'Deactivate Crawler'}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-amber-400/50 hover:text-amber-300 transition cursor-pointer"
                  >
                    <Power className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(c)}
                    title="Delete Crawler"
                    aria-label="Delete Crawler"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-400 hover:border-rose-500/50 hover:text-rose-400 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {loginTarget && (
        <div
          onClick={() => setLoginTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCrawlerLogin}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Crawler Account Login ({loginTarget.platform})
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Assist crawler sign-in so the session cookie stays valid and avoids bot flags.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoginTarget(null)}
                aria-label="Close modal"
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#7C5CFC]/25 bg-[#7C5CFC]/10 p-3.5 text-center">
              <div className="font-display text-lg font-semibold text-white">
                {loginTarget.platform}
              </div>
              <div className="text-[11px] text-[#C4B5FD] mt-0.5">
                Browser Session Auth · {loginTarget.id}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-zinc-300">Account Username / Email</label>
                <input
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-zinc-300">Account Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => setLoginTarget(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
              >
                Save Login Session
              </button>
            </div>
          </form>
        </div>
      )}

      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveCrawler}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <h2 className="font-display text-base font-semibold text-white">
                {editing.isNew ? 'Add New Crawler' : `Update Crawler ${editing.id}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-zinc-300">Platform</label>
                <select
                  value={editing.platform}
                  onChange={(e) => setEditing({ ...editing, platform: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                >
                  <option value="Threads">Threads</option>
                  <option value="X / Twitter">X / Twitter</option>
                  <option value="Instagram">Instagram</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-zinc-300">Crawler Account / Handle</label>
                <input
                  required
                  value={editing.account}
                  onChange={(e) => setEditing({ ...editing, account: e.target.value })}
                  placeholder="@bo_crawler_01"
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>

              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    status: editing.status === 'Active' ? 'Inactive' : 'Active',
                  })
                }
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#09090D] px-3.5 py-2 text-zinc-200 cursor-pointer"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    editing.status === 'Active' ? 'bg-[#B4F056]' : 'bg-zinc-500'
                  }`}
                />
                {editing.status === 'Active' ? 'Crawler Status: Active' : 'Crawler Status: Inactive'}
              </button>
            </div>

            <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
              >
                Save Crawler
              </button>
            </div>
          </form>
        </div>
      )}

      {deactivateTarget && (
        <div
          onClick={() => setDeactivateTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                {deactivateTarget.status === 'Inactive' ? 'Activate Crawler' : 'Deactivate Crawler'}
              </h2>
              <button
                onClick={() => setDeactivateTarget(null)}
                aria-label="Close modal"
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-zinc-300">
              Are you sure you want to{' '}
              {deactivateTarget.status === 'Inactive' ? 'activate' : 'deactivate'} crawler{' '}
              <strong>{deactivateTarget.id}</strong> ({deactivateTarget.account})?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeactivateTarget(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeactivate}
                className="rounded-full bg-amber-500 px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-amber-400 cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          onClick={() => setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">Delete Crawler</h2>
              <button
                onClick={() => setDeleteTarget(null)}
                aria-label="Close modal"
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-zinc-300">
              Are you sure you want to delete crawler <strong>{deleteTarget.id}</strong> (
              {deleteTarget.account})?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Delete Crawler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
