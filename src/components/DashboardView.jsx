import React, { useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  MoreVertical,
  Search,
  Globe,
  RefreshCw,
  Smile,
  Check,
  Sparkles,
} from 'lucide-react';
import { INITIAL_SIGNALS } from '../data/mockData';

const TIME_RANGES = ['Week', 'Month', 'Year'];

const ANALYTICS_POINTS = [
  { label: 'Mar', pos: 420, neg: 290 },
  { label: 'Apr', pos: 610, neg: 340 },
  { label: 'May', pos: 890, neg: 480 },
  { label: 'Jun', pos: 640, neg: 310 },
  { label: 'Jul', pos: 480, neg: 520 },
  { label: 'Aug', pos: 720, neg: 390 },
];

const HEATMAP_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HEATMAP_HOURS = ['1 pm', '2 pm', '3 pm', '4 pm', '5 pm', '6 pm'];
const HEATMAP_VALUES = [
  [0, 1, 1, 2, 1, 0, 0],
  [0, 1, 2, 3, 2, 1, 0],
  [1, 4, 3, 2, 4, 3, 1],
  [1, 2, 3, 5, 3, 2, 0],
  [1, 2, 3, 3, 4, 1, 0],
  [0, 1, 2, 2, 1, 0, 0],
];

const HEATMAP_COLORS = [
  'bg-[#191922]',
  'bg-[#32245C]',
  'bg-[#5238A8]',
  'bg-[#7452F4]',
  'bg-[#9A80FA]',
  'bg-[#C4B5FD]',
];

const EXTRA_SIGNALS = [
  ...INITIAL_SIGNALS,
  {
    id: 'sig-5',
    author: '@budi_ops',
    initials: 'BO',
    platform: 'Threads',
    timestamp: '2h ago',
    reach: '6.4K',
    engagement: 214,
    topic: 'BI-Fast Transfer Fee',
    confidence: 92,
    sentiment: 'positive',
    calibrated: false,
    text: 'Transfer antar bank gratisnya masih jalan mulus hari ini, terbantu banget buat operasional toko.',
  },
];

const SENTIMENT_BADGE = {
  positive: { dot: 'bg-[#B4F056]', text: 'text-zinc-200', label: 'Positive' },
  negative: { dot: 'bg-[#F43F5E]', text: 'text-zinc-200', label: 'Negative' },
  neutral: { dot: 'bg-[#8B5CF6]', text: 'text-zinc-200', label: 'Neutral' },
};

export default function DashboardView({ onOpenStyleGuide }) {
  const [range, setRange] = useState('Month');
  const [hoveredIdx, setHoveredIdx] = useState(3);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [signalQuery, setSignalQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [signals, setSignals] = useState(EXTRA_SIGNALS);

  const cycleSentiment = (id) => {
    const order = ['positive', 'neutral', 'negative'];
    setSignals((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = order[(order.indexOf(s.sentiment) + 1) % order.length];
        return { ...s, sentiment: next, calibrated: true };
      })
    );
  };

  const filteredSignals = signals.filter(
    (s) =>
      s.author.toLowerCase().includes(signalQuery.toLowerCase()) ||
      s.topic.toLowerCase().includes(signalQuery.toLowerCase())
  );

  // Build smooth SVG path helpers for Analytics card
  const W = 320;
  const H = 135;
  const maxVal = 1000;
  const toXY = (val, i) => ({
    x: (i / (ANALYTICS_POINTS.length - 1)) * (W - 20) + 10,
    y: H - 14 - (val / maxVal) * (H - 30),
  });

  const buildSmoothPath = (pts) => {
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const cx = (pts[i].x + pts[i + 1].x) / 2;
      d += ` C ${cx} ${pts[i].y}, ${cx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
    }
    return d;
  };

  const posPts = ANALYTICS_POINTS.map((p, i) => toXY(p.pos, i));
  const negPts = ANALYTICS_POINTS.map((p, i) => toXY(p.neg, i));
  const posPath = buildSmoothPath(posPts);
  const negPath = buildSmoothPath(negPts);
  const posArea = `${posPath} L ${posPts[posPts.length - 1].x} ${H} L ${posPts[0].x} ${H} Z`;
  const activePt = ANALYTICS_POINTS[hoveredIdx];
  const activePosXY = posPts[hoveredIdx];
  const activeNegXY = negPts[hoveredIdx];

  return (
    <div className="space-y-7">
      {/* Hero Greeting + Segmented Allocation Strip (Open Canvas, matching reference) */}
      <div className="grid gap-8 lg:grid-cols-12 items-end pt-2">
        {/* Left: Greeting + Main KPI + Pill CTAs */}
        <div className="lg:col-span-5 space-y-5">
          <h1 className="font-display text-[32px] font-medium tracking-tight leading-tight">
            <span className="text-white">Welcome back, </span>
            <span className="text-zinc-500">Arman</span>
          </h1>

          <div>
            <div className="text-xs font-medium text-zinc-400">Total mentions</div>
            <div className="mt-1.5 flex items-baseline gap-2.5">
              <span className="font-mono-num text-[38px] font-semibold tracking-tight leading-none text-white">
                18,420
                <span className="text-zinc-500 text-2xl">.00</span>
              </span>
              <span className="font-mono-num text-xs font-medium text-[#60A5FA]">
                +14.2%
              </span>
            </div>
            <div className="mt-2 text-xs text-zinc-400">
              Active signals monitored:{' '}
              <span className="text-zinc-200 font-medium">3 Live Channels</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer">
              <span>New Monitor</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer">
              <span>Export Brief</span>
              <ArrowDownLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={onOpenStyleGuide}
              title="Open Design System Style Page"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#14141B] text-zinc-400 hover:text-white hover:border-white/20 transition cursor-pointer"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Period Pill + Segmented Source / Sentiment Strip */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex justify-end">
            <div className="inline-flex rounded-full border border-white/[0.07] bg-[#121218] p-1">
              {TIME_RANGES.map((t) => (
                <button
                  key={t}
                  onClick={() => setRange(t)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition cursor-pointer ${
                    range === t
                      ? 'bg-[#22222C] text-white'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Column Segmented Visualization */}
          <div className="relative pt-2">
            {/* Dashed Horizontal Average Line */}
            <div className="relative mb-5">
              <div className="grid grid-cols-12 gap-3 text-xs">
                <div className="col-span-4 border-r border-white/[0.06] pr-3">
                  <div className="font-mono-num text-sm font-medium text-white">11,420</div>
                </div>
                <div className="col-span-5 border-r border-white/[0.06] pr-3">
                  <div className="font-mono-num text-sm font-medium text-white">4,810</div>
                </div>
                <div className="col-span-3">
                  <div className="font-mono-num text-sm font-medium text-white">2,190</div>
                </div>
              </div>

              <div className="relative mt-4 flex items-center">
                <div className="w-full border-t border-dashed border-white/15" />
                <span className="absolute right-[26%] rounded-full border border-white/10 bg-[#191922] px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                  Average
                </span>
              </div>
            </div>

            {/* Bottom Bars: Solid Violet + Ticked Bars + Dim Ticked Bars */}
            <div className="grid grid-cols-12 gap-3 items-end">
              {/* Segment 1: Threads (Solid Violet Pill Bar) */}
              <div className="col-span-4 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="font-mono-num font-medium text-white">+62%</span>
                  <span className="text-zinc-500">Threads</span>
                </div>
                <div className="h-9 w-full rounded-lg bg-gradient-to-r from-[#5B3CC4] to-[#7C5CFC]" />
              </div>

              {/* Segment 2: X / Twitter (Vertical Violet Ticks) */}
              <div className="col-span-5 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="font-mono-num font-medium text-white">+26%</span>
                  <span className="text-zinc-500">X / Twitter</span>
                </div>
                <div className="flex h-9 items-center justify-between gap-[3px]">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-full w-1.5 rounded-full bg-gradient-to-b from-[#8B6FFF] to-[#4C329E]"
                    />
                  ))}
                </div>
              </div>

              {/* Segment 3: Instagram (Dim Vertical Ticks) */}
              <div className="col-span-3 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="font-mono-num font-medium text-white">12%</span>
                  <span className="text-zinc-500">Instagram</span>
                </div>
                <div className="flex h-9 items-center justify-between gap-[3px]">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <span
                      key={i}
                      className="h-full w-1.5 rounded-full bg-[#2E2748]"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex justify-between text-[11px] text-zinc-500 font-mono-num">
              <span>26 Nov</span>
              <span>02 Des</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-Column Bento Grid (matching reference 3-card row) */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Card 1: Sentiment Analytics (Dual Smooth Spline) */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <Smile className="h-4 w-4 text-zinc-400" />
                <span>Analytics</span>
              </div>
              <button className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:text-white cursor-pointer">
                <MoreVertical className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-4 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-[#B4F056]" />
                Positive
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs bg-zinc-500" />
                Negative
              </span>
            </div>
          </div>

          <div className="relative mt-4">
            {/* Floating Hover Readout */}
            <div
              className="pointer-events-none absolute top-0 z-10 flex flex-col gap-1 transition-all duration-150"
              style={{ left: `${Math.min(Math.max(hoveredIdx * 16, 12), 62)}%` }}
            >
              <div className="font-mono-num rounded-md border border-white/10 bg-[#1B1B24] px-2 py-0.5 text-[10px] font-medium text-white shadow-md">
                <span className="text-[#B4F056] mr-1">|</span>
                {activePt.pos} pos
              </div>
              <div className="font-mono-num rounded-md border border-white/10 bg-[#1B1B24] px-2 py-0.5 text-[10px] font-medium text-zinc-300 shadow-md">
                <span className="text-zinc-500 mr-1">|</span>
                {activePt.neg} neg
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40 overflow-visible">
              <defs>
                <linearGradient id="limeArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B4F056" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#B4F056" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <path d={posArea} fill="url(#limeArea)" />
              <path
                d={negPath}
                fill="none"
                stroke="#52525B"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path d={posPath} fill="none" stroke="#B4F056" strokeWidth="2" />

              {/* Active Vertical Guide + Dots */}
              <line
                x1={activePosXY.x}
                y1={10}
                x2={activePosXY.x}
                y2={H}
                stroke="rgba(255,255,255,0.12)"
                strokeDasharray="3 3"
              />
              <circle cx={activePosXY.x} cy={activePosXY.y} r="4" fill="#B4F056" stroke="#121218" strokeWidth="2" />
              <circle cx={activeNegXY.x} cy={activeNegXY.y} r="3.5" fill="#E4E4E7" stroke="#121218" strokeWidth="2" />

              {/* Invisible Hover Columns */}
              {ANALYTICS_POINTS.map((p, idx) => (
                <rect
                  key={p.label}
                  x={(idx / ANALYTICS_POINTS.length) * W}
                  y={0}
                  width={W / ANALYTICS_POINTS.length}
                  height={H}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                />
              ))}
            </svg>

            <div className="flex justify-between px-1 text-[10px] text-zinc-500 font-mono-num">
              {ANALYTICS_POINTS.map((p, idx) => (
                <span key={p.label} className={hoveredIdx === idx ? 'text-white font-semibold' : ''}>
                  {p.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Activity by Time (Violet Heatmap Matrix) */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <Globe className="h-4 w-4 text-zinc-400" />
              <span>Activity by time</span>
            </div>
            <button className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:text-white cursor-pointer">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4">
            {/* Day Headers */}
            <div className="grid grid-cols-8 gap-1.5 mb-2 text-[10px] text-zinc-500 text-center">
              <div />
              {HEATMAP_DAYS.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            {/* Heatmap Rows */}
            <div className="space-y-1.5">
              {HEATMAP_HOURS.map((hour, rIdx) => (
                <div key={hour} className="grid grid-cols-8 gap-1.5 items-center">
                  <span className="text-[10px] text-zinc-500 font-mono-num">{hour}</span>
                  {HEATMAP_VALUES[rIdx].map((val, cIdx) => (
                    <div
                      key={`${rIdx}-${cIdx}`}
                      onMouseEnter={() => setHoveredCell({ day: HEATMAP_DAYS[cIdx], hour, count: val * 142 + 48 })}
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`h-7 rounded-[6px] transition hover:ring-1 hover:ring-white/40 cursor-pointer ${HEATMAP_COLORS[val]}`}
                    />
                  ))}
                </div>
              ))}
            </div>

            {/* Bottom Legend / Hover Count */}
            <div className="mt-3 flex items-center justify-between text-[10px] text-zinc-500">
              <span className="font-mono-num text-zinc-400">
                {hoveredCell ? `${hoveredCell.day} ${hoveredCell.hour}: ${hoveredCell.count} posts` : 'Peak: Thu 4 pm'}
              </span>
              <div className="flex items-center gap-1">
                <span>Less</span>
                {HEATMAP_COLORS.slice(1).map((c, i) => (
                  <span key={i} className={`h-2.5 w-2.5 rounded-[2px] ${c}`} />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Recent Signals (Compact Triage List with Click-to-Calibrate) */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <RefreshCw className="h-4 w-4 text-zinc-400" />
                <span>Recent signals</span>
              </div>
              <button
                onClick={() => setShowSearch((v) => !v)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-zinc-400 hover:text-white cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>

            {showSearch && (
              <input
                autoFocus
                value={signalQuery}
                onChange={(e) => setSignalQuery(e.target.value)}
                placeholder="Filter @author or topic..."
                className="mt-3 w-full rounded-lg border border-white/10 bg-[#191922] px-3 py-1.5 text-xs text-white outline-none placeholder:text-zinc-500 focus:border-[#7C5CFC]"
              />
            )}

            {/* Signal Rows */}
            <div className="mt-4 divide-y divide-white/[0.05]">
              {filteredSignals.slice(0, 5).map((sig) => {
                const badge = SENTIMENT_BADGE[sig.sentiment];
                return (
                  <div
                    key={sig.id}
                    className="flex items-center justify-between gap-2 py-2.5 first:pt-1 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-zinc-200">
                        {sig.author}
                      </div>
                      <div className="truncate text-[10px] text-zinc-500">
                        {sig.topic}
                      </div>
                    </div>

                    {/* Clickable Sentiment Pill for Quick Calibration */}
                    <button
                      onClick={() => cycleSentiment(sig.id)}
                      title="Click to calibrate sentiment"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#1A1A23] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-[#7C5CFC]/60 transition cursor-pointer shrink-0"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                      <span>{badge.label}</span>
                      {sig.calibrated && <Check className="h-2.5 w-2.5 text-[#B4F056]" />}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono-num text-xs font-medium text-zinc-200">
                        +{sig.engagement}
                      </span>
                      <MoreVertical className="h-3.5 w-3.5 text-zinc-600" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-white/[0.05] flex items-center justify-between text-[10px] text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-[#7C5CFC]" />
              Click any sentiment pill to calibrate
            </span>
            <span className="font-mono-num">{filteredSignals.length} active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
