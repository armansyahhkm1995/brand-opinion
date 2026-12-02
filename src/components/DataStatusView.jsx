import React, { useState } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  StopCircle,
  Download,
  Play,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  X,
  Clock,
  Database,
} from 'lucide-react';
import { INITIAL_SIGNALS } from '../data/mockData';

const INITIAL_CRAWL_TOPICS = [
  {
    id: 'cs-1',
    topic: 'QRIS Timeout',
    platform: 'Threads',
    status: 'Selesai',
    totalPosts: 4280,
    newPosts: 142,
    duration: '1m 24s',
    lastRun: '02 Des 2026, 16:15',
    note: 'API resmi · 0 duplikat dihapus · normalisasi selesai',
  },
  {
    id: 'cs-2',
    topic: 'Cashback 50%',
    platform: 'Threads',
    status: 'Selesai',
    totalPosts: 3640,
    newPosts: 89,
    duration: '58s',
    lastRun: '02 Des 2026, 16:00',
    note: 'API resmi · bahasa terdeteksi (ID)',
  },
  {
    id: 'cs-3',
    topic: 'App v4.2 UI',
    platform: 'Threads',
    status: 'Gagal',
    totalPosts: 2190,
    newPosts: 0,
    duration: '12s',
    lastRun: '02 Des 2026, 15:30',
    note: 'Rate limit sementara · siap ditarik ulang atau otomatis 15 menit lagi',
  },
  {
    id: 'cs-4',
    topic: 'CS Response',
    platform: 'X / Twitter',
    status: 'Berjalan',
    totalPosts: 1450,
    newPosts: 34,
    duration: '42s',
    lastRun: 'Sedang berjalan',
    note: 'Menarik batch halaman ke-3 (mode sample 2027)',
  },
  {
    id: 'cs-5',
    topic: 'Cashback 50%',
    platform: 'Instagram',
    status: 'Selesai',
    totalPosts: 1120,
    newPosts: 51,
    duration: '47s',
    lastRun: '02 Des 2026, 15:00',
    note: 'Mode data contoh (Fase 2027) · selesai',
  },
];

const STATUS_STYLE = {
  Selesai: { dot: 'bg-[#B4F056]', pill: 'bg-[#B4F056]/15 text-[#B4F056]' },
  Berjalan: { dot: 'bg-[#7C5CFC] animate-pulse', pill: 'bg-[#7C5CFC]/20 text-[#C4B5FD]' },
  Gagal: { dot: 'bg-[#F43F5E]', pill: 'bg-rose-500/15 text-rose-400' },
};

const SENTIMENT_BADGE = {
  positive: { dot: 'bg-[#B4F056]', label: 'Positif' },
  neutral: { dot: 'bg-[#8B5CF6]', label: 'Netral' },
  negative: { dot: 'bg-[#F43F5E]', label: 'Negatif' },
};

export default function DataStatusView({ onLogActivity }) {
  const [items, setItems] = useState(INITIAL_CRAWL_TOPICS);
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailItem, setDetailItem] = useState(null);
  const [stopTarget, setStopTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const filtered = items.filter((item) => {
    const matchSearch =
      !search.trim() ||
      item.topic.toLowerCase().includes(search.toLowerCase()) ||
      item.note.toLowerCase().includes(search.toLowerCase());
    const matchPlat = platformFilter === 'all' || item.platform === platformFilter;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchSearch && matchPlat && matchStatus;
  });

  const handleRetryOrManual = (id) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;

    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: 'Berjalan', lastRun: 'Sedang berjalan', note: 'Menarik data manual...' } : i
      )
    );
    if (detailItem?.id === id) {
      setDetailItem((prev) => ({ ...prev, status: 'Berjalan', lastRun: 'Sedang berjalan' }));
    }

    setTimeout(() => {
      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? {
                ...i,
                status: 'Selesai',
                newPosts: i.newPosts + 28,
                totalPosts: i.totalPosts + 28,
                lastRun: 'Baru saja',
                duration: '36s',
                note: 'Penarikan manual selesai · 28 post baru ditambahkan',
              }
            : i
        )
      );
      if (detailItem?.id === id) {
        setDetailItem((prev) => ({
          ...prev,
          status: 'Selesai',
          newPosts: prev.newPosts + 28,
          totalPosts: prev.totalPosts + 28,
          lastRun: 'Baru saja',
          duration: '36s',
        }));
      }
      const msg = `Penarikan data "${target.topic}" (${target.platform}) selesai: +28 post baru.`;
      showToast(msg);
      onLogActivity?.('Perbarui', 'Tarik data manual', msg);
    }, 900);
  };

  const handlePullAll = () => {
    showToast('Menjalankan penarikan data manual untuk semua topik aktif...');
    setItems((prev) =>
      prev.map((i) => ({
        ...i,
        status: 'Selesai',
        lastRun: 'Baru saja',
        note: 'Sinkronisasi massal selesai',
      }))
    );
  };

  const confirmStop = () => {
    if (!stopTarget) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id === stopTarget.id
          ? { ...i, status: 'Gagal', lastRun: 'Dihentikan Admin', note: 'Penarikan dihentikan manual oleh Admin' }
          : i
      )
    );
    const msg = `Penarikan data "${stopTarget.topic}" dihentikan.`;
    showToast(msg);
    onLogActivity?.('Nonaktifkan', 'Hentikan penarikan', msg);
    setStopTarget(null);
  };

  const handleDownloadCsv = (item) => {
    const csv = [
      'author,platform,topic,sentiment,text',
      ...INITIAL_SIGNALS.filter((s) => s.topic === item.topic).map(
        (s) => `"${s.author}","${s.platform}","${s.topic}","${s.sentiment}","${s.text.replace(/"/g, '""')}"`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crawl-${item.topic.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Data CSV "${item.topic}" berhasil diunduh.`);
  };

  // Detail View (Figma Sub-page: Detail Status Penarikan per Topik)
  if (detailItem) {
    const st = STATUS_STYLE[detailItem.status];
    const topicPosts = INITIAL_SIGNALS.filter(
      (s) => s.topic.toLowerCase() === detailItem.topic.toLowerCase()
    );

    return (
      <div className="space-y-6 pb-8">
        <button
          onClick={() => setDetailItem(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Status Penarikan Data
        </button>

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

        {/* Detail Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-2xl font-medium tracking-tight text-white">
                {detailItem.topic}
              </h1>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${st.pill}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                {detailItem.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Platform: {detailItem.platform} · Terakhir ditarik: {detailItem.lastRun}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDownloadCsv(detailItem)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#121218] px-4 py-2 text-xs font-medium text-zinc-200 hover:border-white/25 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV
            </button>
            <button
              onClick={() => handleRetryOrManual(detailItem.id)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" />
              Tarik Data Manual
            </button>
          </div>
        </div>

        {/* 3 KPI Cards (Matching Figma Detail Screen) */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4">
            <div className="text-[11px] text-zinc-400">Total Post Ditarik</div>
            <div className="font-mono-num mt-1.5 text-2xl font-semibold text-white">
              {detailItem.totalPosts.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4">
            <div className="text-[11px] text-zinc-400">Post Baru (Batch Terakhir)</div>
            <div className="font-mono-num mt-1.5 text-2xl font-semibold text-[#B4F056]">
              +{detailItem.newPosts}
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4">
            <div className="text-[11px] text-zinc-400">Durasi Penarikan</div>
            <div className="font-mono-num mt-1.5 text-2xl font-semibold text-white">
              {detailItem.duration}
            </div>
          </div>
        </div>

        {/* Crawled Posts Preview (2-Column Card Grid) */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white">
            Unggahan yang Berhasil Ditarik ({topicPosts.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {topicPosts.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-white/[0.07] bg-[#121218] p-8 text-center text-xs text-zinc-500">
                Belum ada sampel unggahan untuk ditampilkan di batch ini.
              </div>
            ) : (
              topicPosts.map((p) => {
                const sb = SENTIMENT_BADGE[p.sentiment];
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">{p.author}</span>
                        <span className="text-[10px] text-zinc-500">{p.timestamp}</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1A1A23] px-2.5 py-0.5 text-[10px] text-zinc-200">
                        <span className={`h-1.5 w-1.5 rounded-full ${sb.dot}`} />
                        {sb.label}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-300">{p.text}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // Main Page: Card Grid of Crawl Statuses per Topic
  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight text-white">
            Status Penarikan Data
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Pantau status crawler saat menarik postingan berdasarkan topik yang dibuat Analyst di menu Topik Pantauan.
          </p>
        </div>

        <button
          onClick={handlePullAll}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Tarik Data Semua
        </button>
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

      {/* Filter Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121218] p-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs min-w-[220px] flex-1 max-w-sm">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari topik atau catatan crawler..."
              className="w-full bg-transparent text-white outline-none placeholder:text-zinc-500"
            />
          </div>

          <select
            aria-label="Filter platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">Semua platform</option>
            <option value="Threads">Threads</option>
            <option value="X / Twitter">X / Twitter</option>
            <option value="Instagram">Instagram</option>
          </select>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">Semua status</option>
            <option value="Selesai">Selesai</option>
            <option value="Berjalan">Berjalan</option>
            <option value="Gagal">Gagal</option>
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
          Reset Filter
        </button>
      </div>

      {/* 2-Column Card Grid (Matching Topik Pantauan & Hasil Pantauan Card Style) */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-white/[0.07] bg-[#121218] p-10 text-center text-xs text-zinc-500">
            Tidak ada status penarikan data yang cocok.
          </div>
        ) : (
          filtered.map((item) => {
            const st = STATUS_STYLE[item.status];
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between hover:border-white/15 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-semibold text-white">{item.topic}</h2>
                        <span className="rounded-full border border-white/10 bg-[#09090D] px-2.5 py-0.5 text-[10px] text-zinc-300">
                          {item.platform}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-zinc-400">{item.note}</p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-medium shrink-0 ${st.pill}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                      {item.status}
                    </span>
                  </div>

                  {/* Metrics Row */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-[#09090D] p-3 font-mono-num">
                    <div>
                      <div className="text-[10px] text-zinc-500">Total Post</div>
                      <div className="text-xs font-semibold text-white mt-0.5">
                        {item.totalPosts.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-zinc-500">Batch Baru</div>
                      <div className="text-xs font-semibold text-[#B4F056] mt-0.5">
                        +{item.newPosts}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-zinc-500">Durasi</div>
                      <div className="text-xs font-semibold text-zinc-200 mt-0.5">
                        {item.duration}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Timestamp + Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono-num">
                    <Clock className="h-3 w-3" />
                    <span>{item.lastRun}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setDetailItem(item)}
                      title="Lihat Detail Penarikan"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-white/25 hover:text-white transition cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleRetryOrManual(item.id)}
                      title="Tarik Data Ulang / Manual"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-[#7C5CFC] hover:text-white transition cursor-pointer"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${item.status === 'Berjalan' ? 'animate-spin text-[#7C5CFC]' : ''}`} />
                    </button>
                    <button
                      onClick={() => setStopTarget(item)}
                      title="Hentikan Penarikan"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-400 hover:border-rose-500/50 hover:text-rose-400 transition cursor-pointer"
                    >
                      <StopCircle className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Stop Crawl Confirmation Modal (Figma Bottom Modal) */}
      {stopTarget && (
        <div
          onClick={() => setStopTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                Hentikan Penarikan Data
              </h2>
              <button
                onClick={() => setStopTarget(null)}
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-zinc-300">
              Apakah Anda yakin ingin menghentikan penarikan data untuk topik{' '}
              <strong>&quot;{stopTarget.topic}&quot;</strong> ({stopTarget.platform})?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setStopTarget(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={confirmStop}
                className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Ya, Hentikan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
