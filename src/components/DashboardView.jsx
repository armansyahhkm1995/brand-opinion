import React, { useState } from 'react';
import {
  ArrowDownLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Heart,
  MessageSquare,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PLATFORM_DASHBOARD_DATA, INITIAL_SIGNALS } from '../data/mockData';

const PLATFORM_TABS = [
  { id: 'Threads', label: 'Threads', live: true },
  { id: 'X / Twitter', label: 'X / Twitter', live: false },
  { id: 'Instagram', label: 'Instagram', live: false },
];

const DATE_OPTIONS = [
  { id: '1d', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
];

const SENTIMENT_STYLE = {
  positive: { dot: 'bg-[#B4F056]', text: 'text-[#B4F056]', label: 'Positive' },
  neutral: { dot: 'bg-[#8B5CF6]', text: 'text-[#C4B5FD]', label: 'Neutral' },
  negative: { dot: 'bg-[#F43F5E]', text: 'text-rose-400', label: 'Negative' },
};

export default function DashboardView({ onLogActivity }) {
  const [platform, setPlatform] = useState('Threads');
  const [topicQuery, setTopicQuery] = useState('');
  const [dateRange, setDateRange] = useState('7d');
  const [comparePeriod, setComparePeriod] = useState(true);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [hoveredWord, setHoveredWord] = useState(null);
  const [exportToast, setExportToast] = useState(null);

  const data = PLATFORM_DASHBOARD_DATA[platform];
  const maxTrend = Math.max(...data.trend.map((d) => d.pos + d.neu + d.neg));

  const filteredTopics = data.topTopics.filter((t) =>
    t.name.toLowerCase().includes(topicQuery.toLowerCase())
  );

  const filteredPosts = INITIAL_SIGNALS.filter((p) => {
    const matchPlat = p.platform === platform;
    const matchTopic =
      !topicQuery.trim() ||
      p.topic.toLowerCase().includes(topicQuery.toLowerCase()) ||
      p.text.toLowerCase().includes(topicQuery.toLowerCase());
    return matchPlat && matchTopic;
  });

  const handleExportReport = () => {
    const scopeLabel = topicQuery.trim()
      ? `Topic "${topicQuery.trim()}"`
      : `Full Dashboard (${platform})`;

    const reportPayload = {
      brand: 'Brand Opinion',
      platform,
      scope: topicQuery.trim() || 'All Topics',
      dateRange: DATE_OPTIONS.find((d) => d.id === dateRange)?.label,
      kpis: data.kpis,
      topTopics: filteredTopics,
      topKeywords: data.topKeywords,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `brand-opinion-${platform.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${
      topicQuery.trim() ? topicQuery.trim().toLowerCase().replace(/\s+/g, '-') : 'dashboard'
    }.json`;
    a.click();
    URL.revokeObjectURL(url);

    setExportToast(`Report for ${scopeLabel} downloaded successfully.`);
    onLogActivity?.('Download', 'Download report', `Downloaded ${scopeLabel} report from Dashboard.`);
    setTimeout(() => setExportToast(null), 3500);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Row 1: Hero Greeting + Controls Bar */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[30px] font-medium tracking-tight leading-tight">
              <span className="text-white">Welcome back, </span>
              <span className="text-zinc-500">Arman</span>
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Summary of public conversations and sentiment across your monitored brand topics.
            </p>
          </div>

          <button
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer shadow-sm"
          >
            <span>
              {topicQuery.trim()
                ? `Export Report: "${topicQuery.trim()}"`
                : 'Export Dashboard Report'}
            </span>
            <ArrowDownLeft className="h-3.5 w-3.5" />
          </button>
        </div>

        {exportToast && (
          <div className="flex items-center justify-between rounded-2xl border border-[#B4F056]/30 bg-[#B4F056]/10 px-4 py-2.5 text-xs text-[#B4F056]">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {exportToast}
            </span>
            <button onClick={() => setExportToast(null)} aria-label="Close notification" className="cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Toolbar: Platform Tabs + Topic Search + Date Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121218] p-2.5">
          <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#09090D] p-1 border border-white/[0.05]">
            {PLATFORM_TABS.map((tab) => {
              const active = platform === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setPlatform(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-white text-[#09090D] font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.live ? (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-emerald-600' : 'bg-[#B4F056]'
                      }`}
                    />
                  ) : (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                        active ? 'bg-zinc-200 text-zinc-700' : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      Sample
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#09090D] px-3.5 py-1.5 text-xs">
              <Search className="h-3.5 w-3.5 text-zinc-500" />
              <input
                value={topicQuery}
                onChange={(e) => setTopicQuery(e.target.value)}
                placeholder="Search topic..."
                className="w-40 bg-transparent text-white outline-none placeholder:text-zinc-500"
              />
              {topicQuery && (
                <button
                  onClick={() => setTopicQuery('')}
                  aria-label="Clear topic search"
                  className="text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#09090D] px-3 py-1.5 text-xs text-zinc-200">
              <Calendar className="h-3.5 w-3.5 text-zinc-500" />
              <select
                aria-label="Date range filter"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="bg-transparent outline-none cursor-pointer"
              >
                {DATE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[#121218]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setComparePeriod((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                comparePeriod
                  ? 'border-[#7C5CFC]/50 bg-[#7C5CFC]/15 text-[#C4B5FD]'
                  : 'border-white/10 bg-[#09090D] text-zinc-400 hover:text-white'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  comparePeriod ? 'bg-[#B4F056]' : 'bg-zinc-600'
                }`}
              />
              Compare period
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: 4 KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4">
          <div className="text-[11px] text-zinc-400">Total Posts</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-white">
              {data.kpis.totalPosts.toLocaleString()}
            </span>
            {comparePeriod && (
              <span className="font-mono-num text-[11px] text-[#B4F056]">{data.kpis.totalDelta}</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4">
          <div className="text-[11px] text-zinc-400">Unique Authors</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-white">
              {data.kpis.uniqueAuthors.toLocaleString()}
            </span>
            {comparePeriod && (
              <span className="font-mono-num text-[11px] text-[#B4F056]">{data.kpis.authorsDelta}</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4">
          <div className="text-[11px] text-zinc-400">Negative Sentiment</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-semibold text-rose-400">
              {data.kpis.negativePct}%
            </span>
            {comparePeriod && (
              <span className="font-mono-num text-[11px] text-rose-300">{data.kpis.negativeDelta}</span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-4">
          <div className="text-[11px] text-zinc-400">Peak Volume</div>
          <div className="mt-1.5">
            <div className="font-mono-num text-base font-semibold text-white">
              {data.kpis.peakVolume}
            </div>
            <div className="font-mono-num text-[11px] text-zinc-500">{data.kpis.peakSub}</div>
          </div>
        </div>
      </div>

      {/* Row 3: Bento Grid Part 1 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Volume &amp; Sentiment Trend</h2>
              <p className="text-[11px] text-zinc-500">
                Daily positive, neutral, and negative breakdown on {platform}.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-[#B4F056]" /> Positive
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-[#7C5CFC]" /> Neutral
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-[#F43F5E]" /> Negative
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-52 items-end justify-between gap-3 border-b border-white/[0.06] pb-2 pt-8 relative">
            {data.trend.map((d, idx) => {
              const total = d.pos + d.neu + d.neg;
              const hPct = (total / (maxTrend * 1.12)) * 100;
              const posPct = (d.pos / total) * 100;
              const neuPct = (d.neu / total) * 100;
              const negPct = (d.neg / total) * 100;
              const isHover = hoveredDay === idx;
              const delta = Math.round(((total - d.prevTotal) / d.prevTotal) * 100);

              return (
                <div
                  key={d.day}
                  onMouseEnter={() => setHoveredDay(idx)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="relative flex h-full flex-1 flex-col items-center justify-end cursor-pointer"
                >
                  {isHover && (
                    <div className="absolute -top-6 z-20 w-40 rounded-xl border border-white/10 bg-[#1B1B24] p-2.5 text-[11px] text-white shadow-xl">
                      <div className="flex justify-between font-semibold border-b border-white/10 pb-1 mb-1">
                        <span>{d.day}</span>
                        <span className="font-mono-num text-[#C4B5FD]">{total}</span>
                      </div>
                      <div className="space-y-0.5 font-mono-num">
                        <div className="flex justify-between text-[#B4F056]">
                          <span>Positive</span>
                          <span>{d.pos}</span>
                        </div>
                        <div className="flex justify-between text-[#C4B5FD]">
                          <span>Neutral</span>
                          <span>{d.neu}</span>
                        </div>
                        <div className="flex justify-between text-rose-400">
                          <span>Negative</span>
                          <span>{d.neg}</span>
                        </div>
                        {comparePeriod && (
                          <div className="border-t border-white/10 pt-1 mt-1 flex justify-between text-zinc-400">
                            <span>vs prev.</span>
                            <span>{delta >= 0 ? `+${delta}%` : `${delta}%`}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    style={{ height: `${hPct}%` }}
                    className={`flex w-full max-w-[42px] flex-col overflow-hidden rounded-t-lg transition-all ${
                      isHover ? 'ring-2 ring-white/30 scale-[1.03]' : ''
                    }`}
                  >
                    <div style={{ height: `${negPct}%` }} className="bg-[#F43F5E]" />
                    <div style={{ height: `${neuPct}%` }} className="bg-[#7C5CFC]" />
                    <div style={{ height: `${posPct}%` }} className="bg-[#B4F056]" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex justify-between text-[10px] text-zinc-500 font-mono-num">
            {data.trend.map((d) => (
              <span key={d.day} className="flex-1 text-center">
                {d.day}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Top Topics</h2>
            <p className="text-[11px] text-zinc-500">
              Most discussed topics (click to filter).
            </p>
          </div>

          <div className="mt-5 space-y-3.5">
            {filteredTopics.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                No topics matching &quot;{topicQuery}&quot;
              </div>
            ) : (
              filteredTopics.map((topic) => {
                const isSelected = topicQuery.toLowerCase() === topic.name.toLowerCase();
                return (
                  <button
                    key={topic.name}
                    onClick={() => setTopicQuery(isSelected ? '' : topic.name)}
                    className="w-full text-left group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span
                        className={`font-medium transition ${
                          isSelected ? 'text-[#B4F056]' : 'text-zinc-200 group-hover:text-white'
                        }`}
                      >
                        {topic.name}
                      </span>
                      <span className="font-mono-num text-zinc-400">
                        {topic.count.toLocaleString()} posts
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1C1C26]">
                      <div
                        style={{ width: `${topic.pct}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#5B3CC4] to-[#7C5CFC] transition-all group-hover:brightness-110"
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Row 4: Bento Grid Part 2 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4 rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Top Keywords</h2>
            <p className="text-[11px] text-zinc-500">Most frequently mentioned keywords.</p>
          </div>

          <div className="mt-5 space-y-3.5">
            {data.topKeywords.map((kw) => (
              <div key={kw.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-mono-num text-zinc-200">{kw.name}</span>
                  <span className="font-mono-num text-zinc-400">{kw.count}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C1C26]">
                  <div
                    style={{ width: `${kw.pct}%` }}
                    className="h-full rounded-full bg-[#B4F056]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">Popular Keywords</h2>
              <p className="text-[11px] text-zinc-500">
                Size = frequency · color = sentiment.
              </p>
            </div>
            <Sparkles className="h-4 w-4 text-[#7C5CFC] shrink-0" />
          </div>

          <div className="my-4 flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-white/[0.05] bg-[#09090D] p-4 min-h-[170px]">
            {data.wordCloud.map((w) => {
              const s = SENTIMENT_STYLE[w.sentiment];
              return (
                <button
                  key={w.text}
                  onMouseEnter={() => setHoveredWord(w)}
                  onMouseLeave={() => setHoveredWord(null)}
                  onClick={() => setTopicQuery(w.text)}
                  className={`${w.size} ${s.text} rounded-full px-2.5 py-1 transition hover:bg-white/[0.08] cursor-pointer`}
                >
                  {w.text}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span className="font-mono-num text-zinc-300">
              {hoveredWord
                ? `${hoveredWord.text}: ${hoveredWord.count}x (${SENTIMENT_STYLE[hoveredWord.sentiment].label})`
                : 'Hover a keyword for details'}
            </span>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#B4F056]" title="Positive" />
              <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" title="Neutral" />
              <span className="h-2 w-2 rounded-full bg-[#F43F5E]" title="Negative" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Top Posts</h2>
            <p className="text-[11px] text-zinc-500">
              Highest engagement on {platform}.
            </p>
          </div>

          <div className="mt-4 space-y-3 flex-1">
            {filteredPosts.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-500">
                No posts found for this topic on {platform}.
              </div>
            ) : (
              filteredPosts.slice(0, 3).map((post) => {
                const s = SENTIMENT_STYLE[post.sentiment];
                return (
                  <div
                    key={post.id}
                    className="rounded-xl border border-white/[0.06] bg-[#09090D] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-semibold text-white truncate">
                          {post.author}
                        </span>
                        <span className="text-[10px] text-zinc-500">{post.timestamp}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#1A1A23] px-2 py-0.5 text-[10px] text-zinc-200 shrink-0">
                        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                      {post.text}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono-num pt-0.5">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="h-3 w-3" /> {post.engagement}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" /> {post.replies}
                        </span>
                      </div>
                      <a
                        href={post.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-zinc-400 hover:text-white"
                        aria-label="Open original post"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
