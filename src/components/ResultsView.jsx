import React, { useState } from 'react';
import {
  Search,
  ExternalLink,
  MessageSquare,
  Heart,
  Repeat2,
  X,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Check,
  ChevronDown,
} from 'lucide-react';
import { INITIAL_SIGNALS } from '../data/mockData';

const SENTIMENT_BADGE = {
  positive: { dot: 'bg-[#B4F056]', text: 'text-[#B4F056]', label: 'Positif' },
  neutral: { dot: 'bg-[#8B5CF6]', text: 'text-[#C4B5FD]', label: 'Netral' },
  negative: { dot: 'bg-[#F43F5E]', text: 'text-rose-400', label: 'Negatif' },
};

export default function ResultsView({ role, onLogActivity }) {
  const [posts, setPosts] = useState(INITIAL_SIGNALS);
  const [topicSearch, setTopicSearch] = useState('');
  const [keywordSearch, setKeywordSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [sentimentFilter, setSentimentFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('7d');

  // Selection for Bulk Sentiment Change
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkModal, setBulkModal] = useState(null); // { targetSentiment }

  // Single Detail Modal
  const [detailPost, setDetailPost] = useState(null);
  const [draftSentiment, setDraftSentiment] = useState(null);

  const [toast, setToast] = useState(null);

  const canEditSentiment = role === 'Admin' || role === 'Analyst';

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const filtered = posts.filter((p) => {
    const matchTopic =
      !topicSearch.trim() || p.topic.toLowerCase().includes(topicSearch.toLowerCase());
    const matchKeyword =
      !keywordSearch.trim() ||
      p.text.toLowerCase().includes(keywordSearch.toLowerCase()) ||
      p.author.toLowerCase().includes(keywordSearch.toLowerCase());
    const matchPlat = platformFilter === 'all' || p.platform === platformFilter;
    const matchSent = sentimentFilter === 'all' || p.sentiment === sentimentFilter;
    return matchTopic && matchKeyword && matchPlat && matchSent;
  });

  const resetFilters = () => {
    setTopicSearch('');
    setKeywordSearch('');
    setPlatformFilter('all');
    setSentimentFilter('all');
    setTimeFilter('7d');
  };

  const allSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((p) => p.id));
    }
  };

  const toggleSelectOne = (e, id) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openDetail = (post) => {
    setDetailPost(post);
    setDraftSentiment(post.sentiment);
  };

  const saveSingleSentiment = () => {
    if (!detailPost || !draftSentiment) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === detailPost.id
          ? { ...p, sentiment: draftSentiment, calibrated: true, confidence: 100 }
          : p
      )
    );
    const msg = `Sentimen unggahan ${detailPost.author} diubah menjadi ${SENTIMENT_BADGE[draftSentiment].label}.`;
    showToast(msg);
    onLogActivity?.('Perbarui', 'Perbarui sentimen', msg);
    setDetailPost(null);
  };

  const confirmBulkSentiment = () => {
    if (!bulkModal || selectedIds.length === 0) return;
    const { targetSentiment } = bulkModal;
    const count = selectedIds.length;
    setPosts((prev) =>
      prev.map((p) =>
        selectedIds.includes(p.id)
          ? { ...p, sentiment: targetSentiment, calibrated: true, confidence: 100 }
          : p
      )
    );
    setBulkModal(null);
    setSelectedIds([]);
    const msg = `Sentimen ${count} unggahan berhasil diubah secara massal menjadi ${SENTIMENT_BADGE[targetSentiment].label}.`;
    showToast(msg);
    onLogActivity?.('Perbarui', 'Perbarui sentimen massal', msg);
  };

  const selectedPostsList = posts.filter((p) => selectedIds.includes(p.id));

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-medium tracking-tight text-white">
          Hasil Pantauan
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Daftar unggahan hasil penarikan dari Topik Pantauan. Klik kartu untuk detail atau pilih beberapa unggahan untuk ubah sentimen secara massal.
        </p>
      </div>

      {toast && (
        <div className="flex items-center justify-between rounded-2xl border border-[#B4F056]/30 bg-[#B4F056]/10 px-4 py-2.5 text-xs text-[#B4F056]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </span>
          <button onClick={() => setToast(null)} className="cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Filter Card (Matching Figma: 2 Search Inputs + 3 Dropdowns + Reset Filter) */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-xs">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <input
              value={topicSearch}
              onChange={(e) => setTopicSearch(e.target.value)}
              placeholder="Masukkan nama topik di sini ..."
              className="w-full bg-transparent text-white outline-none placeholder:text-zinc-500"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-xs">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <input
              value={keywordSearch}
              onChange={(e) => setKeywordSearch(e.target.value)}
              placeholder="Masukkan kata kunci atau @akun di sini ..."
              className="w-full bg-transparent text-white outline-none placeholder:text-zinc-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">Semua platform</option>
            <option value="Threads">Threads</option>
            <option value="X / Twitter">X / Twitter</option>
            <option value="Instagram">Instagram</option>
          </select>

          <select
            aria-label="Filter sentimen"
            value={sentimentFilter}
            onChange={(e) => setSentimentFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">Semua sentimen</option>
            <option value="positive">Positif</option>
            <option value="neutral">Netral</option>
            <option value="negative">Negatif</option>
          </select>

          <select
            aria-label="Filter waktu"
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="24h">24 jam terakhir</option>
            <option value="7d">7 hari terakhir</option>
            <option value="30d">30 hari terakhir</option>
          </select>

          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition cursor-pointer ml-auto"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Filter
          </button>
        </div>
      </div>

      {/* Bulk Action Bar (Matching Figma: Pilih semua unggahan + count + Ubah Sentimen) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121218] px-4 py-3">
        <div className="flex items-center gap-4">
          {canEditSentiment && (
            <button
              type="button"
              onClick={toggleSelectAll}
              className="inline-flex items-center gap-2 text-xs font-medium text-zinc-200 hover:text-white cursor-pointer"
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded border transition ${
                  allSelected
                    ? 'border-[#7C5CFC] bg-[#7C5CFC] text-white'
                    : 'border-zinc-600 bg-[#09090D]'
                }`}
              >
                {allSelected && <Check className="h-3 w-3 stroke-[2.5]" />}
              </span>
              Pilih semua unggahan
            </button>
          )}
          <span className="font-mono-num text-xs text-zinc-400">
            <strong className="text-white">{filtered.length}</strong> unggahan ditemukan
            {selectedIds.length > 0 && (
              <span className="ml-2 text-[#C4B5FD]">({selectedIds.length} dipilih)</span>
            )}
          </span>
        </div>

        {/* Bulk Sentiment Selector */}
        {canEditSentiment && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-zinc-400">Ubah Sentimen:</span>
            <div className="flex items-center gap-1.5">
              {['positive', 'neutral', 'negative'].map((sent) => (
                <button
                  key={sent}
                  disabled={selectedIds.length === 0}
                  onClick={() => setBulkModal({ targetSentiment: sent })}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                    selectedIds.length === 0
                      ? 'border-white/5 bg-[#09090D] text-zinc-600 cursor-not-allowed'
                      : 'border-white/10 bg-[#1A1A23] text-zinc-200 hover:border-[#7C5CFC] hover:text-white cursor-pointer'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${SENTIMENT_BADGE[sent].dot}`} />
                  {SENTIMENT_BADGE[sent].label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2-Column Card Grid (Same card style as Topik Pantauan + Figma Result Cards) */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-white/[0.07] bg-[#121218] p-10 text-center text-xs text-zinc-500">
            Tidak ada unggahan yang cocok dengan filter saat ini.
          </div>
        ) : (
          filtered.map((post) => {
            const s = SENTIMENT_BADGE[post.sentiment];
            const isSelected = selectedIds.includes(post.id);

            return (
              <div
                key={post.id}
                onClick={() => openDetail(post)}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition cursor-pointer ${
                  isSelected
                    ? 'border-[#7C5CFC] bg-[#7C5CFC]/[0.08] ring-1 ring-[#7C5CFC]/30'
                    : 'border-white/[0.07] bg-[#121218] hover:border-white/15'
                }`}
              >
                <div>
                  {/* Card Top: Checkbox + Author + Sentiment */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {canEditSentiment && (
                        <button
                          type="button"
                          onClick={(e) => toggleSelectOne(e, post.id)}
                          aria-label={`Pilih unggahan ${post.author}`}
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition cursor-pointer ${
                            isSelected
                              ? 'border-[#7C5CFC] bg-[#7C5CFC] text-white'
                              : 'border-zinc-600 bg-[#09090D] hover:border-zinc-400'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3 stroke-[2.5]" />}
                        </button>
                      )}
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E1E2A] text-[11px] font-semibold text-white">
                        {post.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">
                          {post.author}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {post.timestamp} · {post.date}
                        </div>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1A1A23] px-2.5 py-0.5 text-[11px] font-medium text-white shrink-0">
                      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                  </div>

                  {/* Platform & Topic Pills */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full border border-white/10 bg-[#09090D] px-2.5 py-0.5 text-[10px] text-zinc-300">
                      {post.platform}
                    </span>
                    <span className="rounded-full bg-[#7C5CFC]/15 px-2.5 py-0.5 text-[10px] text-[#C4B5FD]">
                      {post.topic}
                    </span>
                    {post.calibrated && (
                      <span className="rounded-full bg-[#B4F056]/15 px-2 py-0.5 text-[10px] text-[#B4F056]">
                        Dikoreksi Analyst
                      </span>
                    )}
                  </div>

                  {/* Post Text */}
                  <p className="mt-3 text-xs leading-relaxed text-zinc-300">{post.text}</p>
                </div>

                {/* Card Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-zinc-500 font-mono-num">
                  <div className="flex items-center gap-3.5">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {post.engagement}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {post.replies}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Repeat2 className="h-3 w-3" /> {post.reposts}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400">Klik untuk detail →</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal 1: Detail Unggahan & Ubah Sentimen Single (Figma Flow) */}
      {detailPost && (
        <div
          onClick={() => setDetailPost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1E1E2A] text-xs font-semibold text-white">
                  {detailPost.initials}
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">{detailPost.author}</h2>
                  <p className="text-[11px] text-zinc-500">
                    {detailPost.date} · {detailPost.platform} · {detailPost.reach} pengikut
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDetailPost(null)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-zinc-500">Topik:</span>
                <span className="rounded-full bg-[#7C5CFC]/15 px-2.5 py-0.5 text-[11px] text-[#C4B5FD]">
                  {detailPost.topic}
                </span>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-[#09090D] p-4 text-xs leading-relaxed text-zinc-200">
                {detailPost.text}
              </div>

              {detailPost.confidence < 75 && !detailPost.calibrated && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Keyakinan AI rendah ({detailPost.confidence}%) — terindikasi sarkasme.
                </div>
              )}
            </div>

            {/* Single Sentiment Selector (Figma: Positif / Netral / Negatif) */}
            <div className="space-y-2.5 border-t border-white/[0.07] pt-4">
              <div className="text-xs font-medium text-zinc-300">
                Ubah sentimen unggahan ini apabila keliru:
              </div>
              {canEditSentiment ? (
                <div className="grid grid-cols-3 gap-2.5">
                  {['positive', 'neutral', 'negative'].map((opt) => {
                    const active = draftSentiment === opt;
                    const s = SENTIMENT_BADGE[opt];
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDraftSentiment(opt)}
                        className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition cursor-pointer ${
                          active
                            ? 'border-white bg-white text-[#09090D] font-semibold'
                            : 'border-white/10 bg-[#09090D] text-zinc-300 hover:border-white/25'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">
                  Mode baca-saja (Executive) — tidak dapat mengubah sentimen.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
              <a
                href={detailPost.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD] hover:underline"
              >
                Buka post asli <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <div className="flex gap-2">
                <button
                  onClick={() => setDetailPost(null)}
                  className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
                >
                  Tutup
                </button>
                {canEditSentiment && (
                  <button
                    onClick={saveSingleSentiment}
                    className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
                  >
                    Simpan Perubahan
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Konfirmasi Ubah Sentimen Massal / Bulk (Figma Bottom-Right Modal) */}
      {bulkModal && (
        <div
          onClick={() => setBulkModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Apakah Anda yakin mengubah sentimen unggahan secara massal?
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    Sentimen yang dipilih:
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#1A1A23] px-2.5 py-0.5 text-white border border-white/10">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          SENTIMENT_BADGE[bulkModal.targetSentiment].dot
                        }`}
                      />
                      {SENTIMENT_BADGE[bulkModal.targetSentiment].label}
                    </span>
                  </span>
                  <span className="font-mono-num text-[#C4B5FD]">
                    {selectedPostsList.length} unggahan terpilih
                  </span>
                </div>
              </div>
              <button
                onClick={() => setBulkModal(null)}
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Preview Selected Cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              {selectedPostsList.map((item) => {
                const cur = SENTIMENT_BADGE[item.sentiment];
                const next = SENTIMENT_BADGE[bulkModal.targetSentiment];
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/[0.07] bg-[#09090D] p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white truncate">{item.author}</span>
                      <div className="flex items-center gap-1 text-[10px] shrink-0">
                        <span className={cur.text}>{cur.label}</span>
                        <span className="text-zinc-500">→</span>
                        <span className={`font-semibold ${next.text}`}>{next.label}</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-zinc-400 line-clamp-2">{item.text}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2.5 border-t border-white/[0.07] pt-4">
              <button
                onClick={() => setBulkModal(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={confirmBulkSentiment}
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
              >
                Terapkan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
