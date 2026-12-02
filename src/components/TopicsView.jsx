import React, { useState } from 'react';
import {
  Plus,
  Search,
  Play,
  Pause,
  Trash2,
  FlaskConical,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import { INITIAL_ISSUES } from '../data/mockData';

export default function TopicsView({ role }) {
  const [issues, setIssues] = useState(INITIAL_ISSUES);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [newKeyword, setNewKeyword] = useState('');
  const [queryTestResult, setQueryTestResult] = useState(null);

  const canEdit = role === 'Admin' || role === 'Analyst';

  const filtered = issues.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.booleanQuery.toLowerCase().includes(search.toLowerCase())
  );

  const openNewIssue = () => {
    setQueryTestResult(null);
    setEditing({
      id: `iss-${Date.now()}`,
      name: '',
      description: '',
      platforms: ['Threads'],
      crawlFreq: '15 menit',
      status: 'Active',
      alertStatus: 'Normal',
      posts7d: 0,
      negativePct: 0,
      booleanQuery: '("brand" OR "produk") NOT "giveaway"',
      keywords: [],
      isNew: true,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.name.trim()) return;
    setIssues((prev) => {
      const exists = prev.some((p) => p.id === editing.id);
      if (exists) return prev.map((p) => (p.id === editing.id ? editing : p));
      return [editing, ...prev];
    });
    setEditing(null);
  };

  const addKeyword = () => {
    if (!newKeyword.trim() || !editing) return;
    setEditing((prev) => ({
      ...prev,
      keywords: [...prev.keywords, { id: `k-${Date.now()}`, text: newKeyword.trim(), active: true }],
    }));
    setNewKeyword('');
  };

  const toggleKeyword = (kid) => {
    setEditing((prev) => ({
      ...prev,
      keywords: prev.keywords.map((k) => (k.id === kid ? { ...k, active: !k.active } : k)),
    }));
  };

  const removeKeyword = (kid) => {
    setEditing((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((k) => k.id !== kid),
    }));
  };

  const runQueryTest = () => {
    setQueryTestResult({
      estimatedPosts: 342,
      sample: [
        '@nadia.kurniawan: "Bayar makan siang pakai QRIS NusaPay barusan muter-muter terus 5 menit..."',
        '@dimas.pratama: "Wah mantap banget ya NusaPay jam makan siang begini servernya ikutan istirahat..."',
      ],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight text-white">
            Topik Pantauan <span className="text-zinc-500">&amp; Query Boolean</span>
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Kelola isu pantauan, kata kunci, frekuensi crawl, dan uji query boolean sebelum disimpan.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#121218] px-3.5 py-2 text-xs">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari isu atau query..."
              className="w-44 bg-transparent text-white outline-none placeholder:text-zinc-500"
            />
          </div>
          {canEdit && (
            <button
              onClick={openNewIssue}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Buat Isu Baru
            </button>
          )}
        </div>
      </div>

      {/* Issues Grid (SMA-12: Nama, Keyword count, Platform, Post 7h, % Negatif, Status Alert) */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((issue) => (
          <div
            key={issue.id}
            className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between hover:border-white/15 transition"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-white">{issue.name}</h2>
                    {issue.alertStatus === 'Triggered' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-300">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        Alert Aktif
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{issue.description}</p>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                    issue.status === 'Active'
                      ? 'bg-[#B4F056]/15 text-[#B4F056]'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {issue.status}
                </span>
              </div>

              {/* Boolean Query Preview */}
              <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#09090D] px-3 py-2 font-mono-num text-[11px] text-[#C4B5FD] truncate">
                {issue.booleanQuery}
              </div>

              {/* Platform & Keyword Pills */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {issue.platforms.map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-white/10 bg-[#1A1A23] px-2.5 py-0.5 text-[10px] text-zinc-300"
                  >
                    {p}
                  </span>
                ))}
                <span className="rounded-full bg-[#7C5CFC]/15 px-2.5 py-0.5 text-[10px] text-[#C4B5FD] font-mono-num">
                  {issue.keywords.length} keyword · tiap {issue.crawlFreq}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
              <div className="flex items-center gap-4 text-xs font-mono-num">
                <div>
                  <span className="text-zinc-500">Post 7h: </span>
                  <span className="text-white font-medium">{issue.posts7d.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-zinc-500">Negatif: </span>
                  <span className={issue.negativePct >= 40 ? 'text-rose-400 font-medium' : 'text-zinc-200'}>
                    {issue.negativePct}%
                  </span>
                </div>
              </div>

              {canEdit && (
                <button
                  onClick={() => {
                    setQueryTestResult(null);
                    setEditing({ ...issue });
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#1A1A23] px-3 py-1 text-[11px] font-medium text-white hover:border-[#7C5CFC] transition cursor-pointer"
                >
                  Kelola Isu <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Issue Modal (SMA-10 & SMA-11: Keyword + Boolean + Uji Query) */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  {editing.isNew ? 'Buat Isu Pantauan Baru' : `Kelola Isu: ${editing.name}`}
                </h2>
                <p className="text-xs text-zinc-400">Atur platform, keyword, dan uji query boolean.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Nama Isu</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Contoh: Gangguan Login Biometrik"
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A23] px-3 py-2 text-xs text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Frekuensi Crawl</label>
                <select
                  value={editing.crawlFreq}
                  onChange={(e) => setEditing({ ...editing, crawlFreq: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A23] px-3 py-2 text-xs text-white outline-none focus:border-[#7C5CFC]"
                >
                  <option value="15 menit">Setiap 15 menit</option>
                  <option value="30 menit">Setiap 30 menit</option>
                  <option value="1 jam">Setiap 1 jam</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Deskripsi</label>
              <input
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Tujuan pemantauan isu ini..."
                className="w-full rounded-xl border border-white/10 bg-[#1A1A23] px-3 py-2 text-xs text-white outline-none focus:border-[#7C5CFC]"
              />
            </div>

            {/* Keywords */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-300">Daftar Keyword (Tambah / Jeda / Hapus)</label>
              <div className="flex gap-2">
                <input
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder="Tambah keyword baru..."
                  className="flex-1 rounded-xl border border-white/10 bg-[#1A1A23] px-3 py-2 text-xs text-white outline-none focus:border-[#7C5CFC]"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  className="rounded-xl bg-[#7C5CFC] px-4 py-2 text-xs font-medium text-white hover:bg-[#6A48F5] cursor-pointer"
                >
                  Tambah
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {editing.keywords.map((k) => (
                  <div
                    key={k.id}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                      k.active
                        ? 'border-white/15 bg-[#1A1A23] text-white'
                        : 'border-white/5 bg-[#09090D] text-zinc-500 line-through'
                    }`}
                  >
                    <span>{k.text}</span>
                    <button type="button" onClick={() => toggleKeyword(k.id)} title="Jeda/Aktifkan" className="cursor-pointer hover:text-[#B4F056]">
                      {k.active ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    </button>
                    <button type="button" onClick={() => removeKeyword(k.id)} title="Hapus" className="cursor-pointer hover:text-rose-400">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Boolean Query + Uji Query (SMA-11) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-300">
                  Query Boolean (Mendukung AND, OR, NOT, &quot;frasa persis&quot;)
                </label>
                <button
                  type="button"
                  onClick={runQueryTest}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#7C5CFC]/40 bg-[#7C5CFC]/15 px-3 py-1 text-[11px] font-medium text-[#C4B5FD] hover:bg-[#7C5CFC]/25 cursor-pointer"
                >
                  <FlaskConical className="h-3 w-3" />
                  Uji Query
                </button>
              </div>
              <textarea
                rows={2}
                value={editing.booleanQuery}
                onChange={(e) => setEditing({ ...editing, booleanQuery: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-[#09090D] p-3 font-mono-num text-xs text-[#C4B5FD] outline-none focus:border-[#7C5CFC]"
              />

              {queryTestResult && (
                <div className="rounded-xl border border-[#B4F056]/30 bg-[#B4F056]/10 p-3 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-[#B4F056]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Perkiraan hasil: <span className="font-mono-num">{queryTestResult.estimatedPosts} post</span> cocok dalam 7 hari terakhir
                  </div>
                  <div className="space-y-1 text-[11px] text-zinc-300">
                    {queryTestResult.sample.map((s, idx) => (
                      <div key={idx} className="truncate">• {s}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
              >
                Simpan Isu
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
