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
} from 'lucide-react';
import { INITIAL_SIGNALS, INITIAL_ISSUES } from '../data/mockData';

const SENTIMENT_BADGE = {
  positive: { dot: 'bg-[#B4F056]', label: 'Positif' },
  neutral: { dot: 'bg-[#8B5CF6]', label: 'Netral' },
  negative: { dot: 'bg-[#F43F5E]', label: 'Negatif' },
};

export default function ResultsView({ role }) {
  const [posts, setPosts] = useState(INITIAL_SIGNALS);
  const [query, setQuery] = useState('');
  const [issueFilter, setIssueFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [sentimentFilter, setSentimentFilter] = useState('all');
  const [selectedPost, setSelectedPost] = useState(null);

  const canCorrect = role === 'Admin' || role === 'Analyst';

  const filtered = posts.filter((p) => {
    const matchQ =
      !query ||
      p.text.toLowerCase().includes(query.toLowerCase()) ||
      p.author.toLowerCase().includes(query.toLowerCase());
    const matchIssue = issueFilter === 'all' || p.topic === issueFilter;
    const matchPlat = platformFilter === 'all' || p.platform === platformFilter;
    const matchSent = sentimentFilter === 'all' || p.sentiment === sentimentFilter;
    return matchQ && matchIssue && matchPlat && matchSent;
  });

  const updateSentiment = (id, newSentiment) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, sentiment: newSentiment, calibrated: true, confidence: 100 } : p
      )
    );
    setSelectedPost((prev) =>
      prev && prev.id === id ? { ...prev, sentiment: newSentiment, calibrated: true, confidence: 100 } : prev
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-medium tracking-tight text-white">
          Hasil Pantauan <span className="text-zinc-500">&amp; Pencarian Post</span>
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Cari percakapan berdasarkan kata, isu, platform, dan sentimen. Buka detail post untuk koreksi label.
        </p>
      </div>

      {/* Filter Card (SMA-55) */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs">
          <Search className="h-3.5 w-3.5 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kata atau @akun..."
            className="w-full bg-transparent text-white outline-none placeholder:text-zinc-500"
          />
        </div>

        <select
          value={issueFilter}
          onChange={(e) => setIssueFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC]"
        >
          <option value="all">Semua Isu</option>
          {INITIAL_ISSUES.map((i) => (
            <option key={i.id} value={i.name}>
              {i.name}
            </option>
          ))}
        </select>

        <select
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC]"
        >
          <option value="all">Semua Platform</option>
          <option value="Threads">Threads (Live)</option>
          <option value="X / Twitter">X / Twitter (Sample)</option>
          <option value="Instagram">Instagram (Sample)</option>
        </select>

        <select
          value={sentimentFilter}
          onChange={(e) => setSentimentFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC]"
        >
          <option value="all">Semua Sentimen</option>
          <option value="positive">Positif</option>
          <option value="neutral">Netral</option>
          <option value="negative">Negatif</option>
        </select>
      </div>

      {/* Results List */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121218] divide-y divide-white/[0.06]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-zinc-500">
            Tidak ada post yang cocok dengan filter saat ini.
          </div>
        ) : (
          filtered.map((post) => {
            const s = SENTIMENT_BADGE[post.sentiment];
            return (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="flex flex-wrap items-start justify-between gap-4 p-5 hover:bg-white/[0.02] transition cursor-pointer"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-white">{post.author}</span>
                    <span className="rounded-full bg-[#1A1A23] px-2 py-0.5 text-[10px] text-zinc-300 border border-white/10">
                      {post.platform}
                    </span>
                    <span className="rounded-full bg-[#7C5CFC]/15 px-2 py-0.5 text-[10px] text-[#C4B5FD]">
                      {post.topic}
                    </span>
                    <span className="text-[11px] text-zinc-500">{post.timestamp}</span>
                  </div>

                  <p className="text-[13px] leading-relaxed text-zinc-300">{post.text}</p>

                  <div className="flex items-center gap-4 text-[11px] text-zinc-500 font-mono-num pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {post.engagement}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {post.replies}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Repeat2 className="h-3 w-3" /> {post.reposts}
                    </span>
                    <span>Lang: {post.lang}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1A1A23] px-3 py-1 text-xs font-medium text-white">
                    <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                    {s.label}
                  </span>
                  {post.calibrated ? (
                    <span className="text-[10px] text-[#B4F056]">Dikoreksi manual</span>
                  ) : (
                    <span className="font-mono-num text-[10px] text-zinc-500">
                      Keyakinan: {post.confidence}%
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Detail Post Modal (SMA-56 & SMA-45: Isi, Metrik, Tautan Asli, Koreksi Sentimen) */}
      {selectedPost && (
        <div
          onClick={() => setSelectedPost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-white">{selectedPost.author}</h2>
                  <span className="rounded-full bg-[#1A1A23] px-2.5 py-0.5 text-[10px] text-zinc-300 border border-white/10">
                    {selectedPost.platform}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {selectedPost.date} · {selectedPost.reach} pengikut
                </p>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-zinc-200">{selectedPost.text}</p>

            {selectedPost.confidence < 75 && !selectedPost.calibrated && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Tingkat keyakinan AI rendah ({selectedPost.confidence}%) — terindikasi sarkasme.
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-white/[0.06] bg-[#09090D] p-3 text-center font-mono-num">
              <div>
                <div className="text-[10px] text-zinc-500">Interaksi</div>
                <div className="text-sm font-semibold text-white">{selectedPost.engagement}</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">Balasan</div>
                <div className="text-sm font-semibold text-white">{selectedPost.replies}</div>
              </div>
              <div>
                <div className="text-[10px] text-zinc-500">Repost</div>
                <div className="text-sm font-semibold text-white">{selectedPost.reposts}</div>
              </div>
            </div>

            {/* Koreksi Label Sentimen (SMA-45) */}
            <div className="space-y-2 border-t border-white/[0.07] pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">Koreksi Label Sentimen</span>
                {selectedPost.calibrated && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#B4F056]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Tersimpan ke model
                  </span>
                )}
              </div>
              {canCorrect ? (
                <div className="grid grid-cols-3 gap-2">
                  {['positive', 'neutral', 'negative'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => updateSentiment(selectedPost.id, opt)}
                      className={`rounded-full py-2 text-xs font-medium transition cursor-pointer ${
                        selectedPost.sentiment === opt
                          ? 'bg-white text-[#09090D] font-semibold'
                          : 'border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {SENTIMENT_BADGE[opt].label}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Mode baca-saja (Executive) — tidak dapat mengubah label.</p>
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              <a
                href={selectedPost.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C4B5FD] hover:underline"
              >
                Buka post asli <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={() => setSelectedPost(null)}
                className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
