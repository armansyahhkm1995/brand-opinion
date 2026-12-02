import React, { useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { INITIAL_ISSUES } from '../data/mockData';

const PLATFORM_TABS = ['All', 'Threads', 'X / Twitter', 'Instagram'];
const ALL_PLATFORMS = ['Threads', 'X / Twitter', 'Instagram'];

function KeywordInputGroup({ label, hint, tags, onAdd, onRemove, tone = 'violet' }) {
  const [inputVal, setInputVal] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (inputVal.trim()) {
        onAdd(inputVal.trim());
        setInputVal('');
      }
    }
  };

  const handleAddClick = () => {
    if (inputVal.trim()) {
      onAdd(inputVal.trim());
      setInputVal('');
    }
  };

  const pillClass =
    tone === 'rose'
      ? 'border-rose-500/30 bg-rose-500/15 text-rose-300'
      : tone === 'lime'
      ? 'border-[#B4F056]/30 bg-[#B4F056]/15 text-[#B4F056]'
      : 'border-[#7C5CFC]/30 bg-[#7C5CFC]/15 text-[#C4B5FD]';

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-xs font-medium text-zinc-200">{label}</label>
        {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
      </div>
      <div className="flex gap-2">
        <input
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type keyword and press Enter..."
          className="flex-1 rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-white outline-none placeholder:text-zinc-500 focus:border-[#7C5CFC]"
        />
        <button
          type="button"
          onClick={handleAddClick}
          className="rounded-xl border border-white/10 bg-[#1A1A23] px-3.5 py-2 text-xs font-medium text-white hover:border-white/25 cursor-pointer"
        >
          Add
        </button>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${pillClass}`}
            >
              {tag}
              <button
                type="button"
                onClick={() => onRemove(idx)}
                aria-label={`Remove ${tag}`}
                className="hover:text-white cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TopicsView({ role, onLogActivity }) {
  const [issues, setIssues] = useState(INITIAL_ISSUES);
  const [platformTab, setPlatformTab] = useState('All');
  const [search, setSearch] = useState('');
  const [detailTopic, setDetailTopic] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deletingTopic, setDeletingTopic] = useState(null);
  const [toast, setToast] = useState(null);

  const canEdit = role === 'Admin' || role === 'Analyst';

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = issues.filter((i) => {
    const matchPlat = platformTab === 'All' || i.platforms.includes(platformTab);
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      i.name.toLowerCase().includes(q) ||
      i.description.toLowerCase().includes(q) ||
      i.mustContain.some((w) => w.toLowerCase().includes(q)) ||
      i.orContain.some((w) => w.toLowerCase().includes(q));
    return matchPlat && matchSearch;
  });

  const openNewTopic = () => {
    setEditing({
      id: `iss-${Date.now()}`,
      name: '',
      description: '',
      platforms: ['Threads'],
      crawlFreq: '15 min',
      status: 'Active',
      alertStatus: 'Normal',
      posts7d: 0,
      negativePct: 0,
      mustContain: [],
      orContain: [],
      excludeContain: [],
      isNew: true,
    });
  };

  const togglePlatform = (plat) => {
    setEditing((prev) => {
      const has = prev.platforms.includes(plat);
      const next = has ? prev.platforms.filter((p) => p !== plat) : [...prev.platforms, plat];
      return { ...prev, platforms: next.length ? next : [plat] };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.name.trim()) return;
    const { isNew, ...cleanTopic } = editing;
    setIssues((prev) => {
      const exists = prev.some((p) => p.id === cleanTopic.id);
      if (exists) return prev.map((p) => (p.id === cleanTopic.id ? cleanTopic : p));
      return [cleanTopic, ...prev];
    });
    setEditing(null);
    const msg = isNew ? `Topic "${cleanTopic.name}" added.` : `Topic "${cleanTopic.name}" updated.`;
    showToast(msg);
    onLogActivity?.(isNew ? 'Add' : 'Update', isNew ? 'Add topic' : 'Update topic', msg);
  };

  const confirmDelete = () => {
    if (!deletingTopic) return;
    setIssues((prev) => prev.filter((i) => i.id !== deletingTopic.id));
    const msg = `Topic "${deletingTopic.name}" deleted.`;
    showToast(msg);
    onLogActivity?.('Deactivate', 'Delete topic', msg);
    setDeletingTopic(null);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight text-white">
            Monitored Topics
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Manage monitored topics, keyword rules, and data crawl schedules.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={openNewTopic}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add New Topic
          </button>
        )}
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

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121218] p-2.5">
        <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#09090D] p-1 border border-white/[0.05]">
          {PLATFORM_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setPlatformTab(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                platformTab === tab
                  ? 'bg-white text-[#09090D] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#09090D] px-3.5 py-1.5 text-xs">
          <Search className="h-3.5 w-3.5 text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topics or keywords..."
            className="w-52 bg-transparent text-white outline-none placeholder:text-zinc-500"
          />
        </div>
      </div>

      {/* Topic Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-white/[0.07] bg-[#121218] p-10 text-center text-xs text-zinc-500">
            No monitored topics match your filter.
          </div>
        ) : (
          filtered.map((topic) => (
            <div
              key={topic.id}
              className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between hover:border-white/15 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-white">{topic.name}</h2>
                      {topic.alertStatus === 'Triggered' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-300">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Alert Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">{topic.description}</p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium shrink-0 ${
                      topic.status === 'Active'
                        ? 'bg-[#B4F056]/15 text-[#B4F056]'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {topic.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 rounded-xl border border-white/[0.06] bg-[#09090D] p-3 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-zinc-500 mr-1">Must contain:</span>
                    {topic.mustContain.length > 0 ? (
                      topic.mustContain.map((w, idx) => (
                        <span key={idx} className="rounded-full bg-[#7C5CFC]/20 px-2 py-0.5 text-[#C4B5FD]">
                          {w}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-600">—</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-zinc-500 mr-1">Or contain:</span>
                    {topic.orContain.length > 0 ? (
                      topic.orContain.map((w, idx) => (
                        <span key={idx} className="rounded-full bg-white/10 px-2 py-0.5 text-zinc-200">
                          {w}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-600">—</span>
                    )}
                  </div>
                  {topic.excludeContain.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-zinc-500 mr-1">Exclude if:</span>
                      {topic.excludeContain.map((w, idx) => (
                        <span key={idx} className="rounded-full bg-rose-500/15 px-2 py-0.5 text-rose-300">
                          {w}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {topic.platforms.map((p) => (
                    <span
                      key={p}
                      className="rounded-full border border-white/10 bg-[#1A1A23] px-2.5 py-0.5 text-[10px] text-zinc-300"
                    >
                      {p}
                    </span>
                  ))}
                  <span className="font-mono-num text-[10px] text-zinc-500 ml-1">
                    · every {topic.crawlFreq}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <div className="flex items-center gap-4 text-xs font-mono-num">
                  <div>
                    <span className="text-zinc-500">7d Posts: </span>
                    <span className="text-white font-medium">{topic.posts7d.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Negative: </span>
                    <span className={topic.negativePct >= 40 ? 'text-rose-400 font-medium' : 'text-zinc-200'}>
                      {topic.negativePct}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setDetailTopic(topic)}
                    title="View Topic Details"
                    aria-label="View Topic Details"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-white/25 hover:text-white transition cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  {canEdit && (
                    <>
                      <button
                        onClick={() => setEditing({ ...topic, isNew: false })}
                        title="Update Topic"
                        aria-label="Update Topic"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-[#7C5CFC] hover:text-white transition cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingTopic(topic)}
                        title="Delete Topic"
                        aria-label="Delete Topic"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-400 hover:border-rose-500/50 hover:text-rose-400 transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal 1: Topic Details */}
      {detailTopic && (
        <div
          onClick={() => setDetailTopic(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">Topic Details</h2>
                <p className="text-xs text-zinc-400">{detailTopic.name}</p>
              </div>
              <button
                onClick={() => setDetailTopic(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="text-zinc-500">Description</div>
                <div className="text-zinc-200 mt-0.5">{detailTopic.description}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-zinc-500">Platforms</div>
                  <div className="text-white mt-0.5">{detailTopic.platforms.join(', ')}</div>
                </div>
                <div>
                  <div className="text-zinc-500">Crawl Frequency</div>
                  <div className="text-white mt-0.5 font-mono-num">Every {detailTopic.crawlFreq}</div>
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-white/[0.06] bg-[#09090D] p-4">
                <div>
                  <div className="text-zinc-400 mb-1">Must contain words:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {detailTopic.mustContain.map((w, i) => (
                      <span key={i} className="rounded-full bg-[#7C5CFC]/20 px-2.5 py-0.5 text-[11px] text-[#C4B5FD]">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-400 mb-1">Or contain words:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {detailTopic.orContain.map((w, i) => (
                      <span key={i} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-zinc-200">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-400 mb-1">Exclude if words appear:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {detailTopic.excludeContain.length > 0 ? (
                      detailTopic.excludeContain.map((w, i) => (
                        <span key={i} className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] text-rose-300">
                          {w}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-600">None</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {canEdit && (
                <button
                  onClick={() => {
                    const target = detailTopic;
                    setDetailTopic(null);
                    setEditing({ ...target, isNew: false });
                  }}
                  className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
                >
                  Update Topic
                </button>
              )}
              <button
                onClick={() => setDetailTopic(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Add / Update Topic */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  {editing.isNew ? 'Add New Monitored Topic' : 'Update Monitored Topic'}
                </h2>
                <p className="text-xs text-zinc-400">
                  Configure main details and keyword matching rules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Main Information
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Topic Name</label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    placeholder="e.g., QRIS Payment Timeout"
                    className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-white outline-none focus:border-[#7C5CFC]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">Crawl Frequency</label>
                  <select
                    value={editing.crawlFreq}
                    onChange={(e) => setEditing({ ...editing, crawlFreq: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-white outline-none focus:border-[#7C5CFC]"
                  >
                    <option value="15 min">Every 15 minutes</option>
                    <option value="30 min">Every 30 minutes</option>
                    <option value="1 hour">Every 1 hour</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Topic Description</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="Describe the goal of monitoring this topic..."
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] p-3 text-xs text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300 block">Monitored Platforms</label>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_PLATFORMS.map((plat) => {
                      const active = editing.platforms.includes(plat);
                      return (
                        <button
                          type="button"
                          key={plat}
                          onClick={() => togglePlatform(plat)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                            active
                              ? 'bg-[#7C5CFC] text-white'
                              : 'border border-white/10 bg-[#09090D] text-zinc-400 hover:text-white'
                          }`}
                        >
                          {plat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      status: editing.status === 'Active' ? 'Paused' : 'Active',
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#09090D] px-3.5 py-2 text-xs text-zinc-200 cursor-pointer"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      editing.status === 'Active' ? 'bg-[#B4F056]' : 'bg-zinc-500'
                    }`}
                  />
                  {editing.status === 'Active' ? 'Monitoring Active' : 'Monitoring Paused'}
                </button>
              </div>
            </div>

            <div className="space-y-4 border-t border-white/[0.07] pt-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Keyword Rules
                </div>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Define word combinations to automatically filter relevant conversations.
                </p>
              </div>

              <KeywordInputGroup
                label="Must contain words:"
                hint="All words required"
                tags={editing.mustContain}
                tone="violet"
                onAdd={(w) => setEditing({ ...editing, mustContain: [...editing.mustContain, w] })}
                onRemove={(idx) =>
                  setEditing({
                    ...editing,
                    mustContain: editing.mustContain.filter((_, i) => i !== idx),
                  })
                }
              />

              <KeywordInputGroup
                label="Or contain words:"
                hint="At least one word matches"
                tags={editing.orContain}
                tone="lime"
                onAdd={(w) => setEditing({ ...editing, orContain: [...editing.orContain, w] })}
                onRemove={(idx) =>
                  setEditing({
                    ...editing,
                    orContain: editing.orContain.filter((_, i) => i !== idx),
                  })
                }
              />

              <KeywordInputGroup
                label="Exclude if words appear:"
                hint="Ignore posts with these words"
                tags={editing.excludeContain}
                tone="rose"
                onAdd={(w) =>
                  setEditing({ ...editing, excludeContain: [...editing.excludeContain, w] })
                }
                onRemove={(idx) =>
                  setEditing({
                    ...editing,
                    excludeContain: editing.excludeContain.filter((_, i) => i !== idx),
                  })
                }
              />
            </div>

            <div className="flex justify-end gap-2.5 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
              >
                Save Topic
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: Delete Topic */}
      {deletingTopic && (
        <div
          onClick={() => setDeletingTopic(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">Delete Topic</h2>
              <button
                onClick={() => setDeletingTopic(null)}
                aria-label="Close modal"
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-zinc-300">
              Are you sure you want to delete topic <strong>&quot;{deletingTopic.name}&quot;</strong>?
              This will stop data crawling for this topic.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingTopic(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Delete Topic
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
