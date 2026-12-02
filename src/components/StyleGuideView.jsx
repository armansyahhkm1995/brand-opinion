import React from 'react';
import {
  Check,
  Sparkles,
  Palette,
  Type,
  Box,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';

const COLOR_GROUPS = [
  {
    title: 'Obsidian Surface & Canvas',
    tokens: [
      { name: 'bg-obsidian', hex: '#09090D', desc: 'Main canvas background', border: true },
      { name: 'bg-card', hex: '#121218', desc: 'Bento card container', border: true },
      { name: 'bg-elevated', hex: '#1A1A23', desc: 'Pills, badges & inputs', border: true },
      { name: 'border-hairline', hex: 'rgba(255,255,255,0.07)', desc: '1px subtle divider', border: true },
    ],
  },
  {
    title: 'Electric Violet & Contrast',
    tokens: [
      { name: 'violet-primary', hex: '#7C5CFC', desc: 'Bars, heatmap & active glow' },
      { name: 'violet-deep', hex: '#5B3CC4', desc: 'Gradient base & mid heatmap' },
      { name: 'pill-active', hex: '#FFFFFF', desc: 'Active nav & primary CTA' },
      { name: 'text-muted', hex: '#71717A', desc: 'Secondary labels & dates' },
    ],
  },
  {
    title: 'Semantic Signal Accents',
    tokens: [
      { name: 'lime-positive', hex: '#B4F056', desc: 'Positive curve & dot badge' },
      { name: 'rose-negative', hex: '#F43F5E', desc: 'Negative spike & alert dot' },
      { name: 'violet-neutral', hex: '#8B5CF6', desc: 'Neutral classification dot' },
      { name: 'sky-delta', hex: '#60A5FA', desc: 'KPI growth delta (+14.2%)' },
    ],
  },
];

export default function StyleGuideView() {
  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#121218] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7C5CFC]/30 bg-[#7C5CFC]/15 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" />
              Brand Opinion Design System · Obsidian Edition
            </div>
            <h1 className="font-display mt-3 text-2xl font-semibold tracking-tight text-white">
              Style Foundation for All Remake Pages
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-400">
              Dark Obsidian canvas (`#09090D`), floating white-pill navigation, Electric Violet data ramps (`#7C5CFC`),
              and Acid Lime (`#B4F056`) trend accents.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-white/[0.08] bg-[#1A1A23] px-4 py-2 text-xs text-zinc-400">
            <span>Radius: <strong className="text-white font-mono-num">16px / 999px</strong></span>
            <span className="text-zinc-600">|</span>
            <span>Border: <strong className="text-white font-mono-num">1px 7% White</strong></span>
          </div>
        </div>
      </div>

      {/* 1. Color Tokens */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <Palette className="h-4 w-4 text-[#7C5CFC]" />
          <span>01. Color Tokens</span>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {COLOR_GROUPS.map((group) => (
            <div key={group.title} className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5">
              <h3 className="mb-3.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {group.title}
              </h3>
              <div className="space-y-3">
                {group.tokens.map((t) => (
                  <div key={t.name} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-8 w-8 shrink-0 rounded-lg ${t.border ? 'border border-white/15' : ''}`}
                        style={{ backgroundColor: t.hex }}
                      />
                      <div>
                        <div className="text-xs font-medium text-white">{t.name}</div>
                        <div className="text-[11px] text-zinc-500">{t.desc}</div>
                      </div>
                    </div>
                    <code className="font-mono-num rounded bg-[#1A1A23] px-2 py-0.5 text-[11px] text-zinc-300">
                      {t.hex}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Typography & Components */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-white">
            <Type className="h-4 w-4 text-[#7C5CFC]" />
            <span>02. Typography</span>
          </div>
          <div className="space-y-4 divide-y divide-white/[0.06]">
            <div className="pt-1">
              <div className="font-mono-num text-[10px] text-[#B4F056]">Hero Greeting · 32px Medium</div>
              <div className="font-display mt-1 text-2xl font-medium">
                <span className="text-white">Welcome back, </span>
                <span className="text-zinc-500">Arman</span>
              </div>
            </div>
            <div className="pt-3">
              <div className="font-mono-num text-[10px] text-[#B4F056]">Hero Metric · 38px Tabular Mono</div>
              <div className="font-mono-num mt-1 text-3xl font-semibold text-white">
                18,420<span className="text-zinc-500 text-xl">.00</span>{' '}
                <span className="text-xs text-[#60A5FA]">+14.2%</span>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-white">
            <Box className="h-4 w-4 text-[#7C5CFC]" />
            <span>03. Pill Buttons &amp; Sentiment Badges</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D]">
              Primary Pill <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#1A1A23] px-4 py-2 text-xs font-medium text-zinc-200">
              Secondary Pill
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-full bg-[#7C5CFC] px-4 py-2 text-xs font-medium text-white">
              Violet Accent
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#1A1A23] px-3 py-1 text-xs text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B4F056]" />
              Positive
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#1A1A23] px-3 py-1 text-xs text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" />
              Neutral
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#1A1A23] px-3 py-1 text-xs text-zinc-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F43F5E]" />
              Negative
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#B4F056]/30 bg-[#B4F056]/10 px-2.5 py-1 text-[11px] font-medium text-[#B4F056]">
              <Check className="h-3 w-3" /> Calibrated
            </span>
          </div>
        </section>
      </div>

      {/* 3. Layout Rules */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-white">
          <SlidersHorizontal className="h-4 w-4 text-[#7C5CFC]" />
          <span>04. Layout Grammar (Applied Across All Remake Pages)</span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs text-zinc-400">
          <div className="rounded-xl border border-white/[0.06] bg-[#16161E] p-3.5">
            <div className="font-medium text-white">Top Pill Navigation</div>
            <p className="mt-1">No bulky left sidebar. Centered floating pill bar with solid white active tab.</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#16161E] p-3.5">
            <div className="font-medium text-white">Open-Canvas Hero</div>
            <p className="mt-1">Primary KPI &amp; channel allocation sit directly on `#09090D` without card borders.</p>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#16161E] p-3.5">
            <div className="font-medium text-white">3-Column Bento Grid</div>
            <p className="mt-1">Analytics curves, time heatmaps, and compact triage lists inside `#121218` cards.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
