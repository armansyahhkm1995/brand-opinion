import React, { useState } from 'react';
import { FileText, Download, CheckCircle2, Calendar, FileSpreadsheet } from 'lucide-react';
import { INITIAL_ISSUES } from '../data/mockData';

const REPORT_TYPES = [
  { id: 'issue-summary', label: 'Ringkasan Isu', desc: 'KPI utama, komposisi sentimen, dan topik teratas.' },
  { id: 'sentiment-trend', label: 'Sentimen & Tren', desc: 'Grafik volume harian dan pergeseran sentimen antar periode.' },
  { id: 'topics', label: 'Analisis Topik', desc: 'Klaster topik dominan, kata kunci, dan contoh post.' },
  { id: 'influencers', label: 'Akun Berpengaruh (2027 Preview)', desc: 'Peringkat akun berdasarkan interaksi dan jangkauan.' },
];

export default function ReportsView({ role, onLogActivity }) {
  const [reportType, setReportType] = useState('issue-summary');
  const [selectedIssue, setSelectedIssue] = useState('all');
  const [period, setPeriod] = useState('7d');
  const [format, setFormat] = useState('PDF');
  const [exported, setExported] = useState(false);

  const isExecutive = role === 'Executive';

  const handleExport = () => {
    setExported(true);
    const label = REPORT_TYPES.find((r) => r.id === reportType)?.label;
    onLogActivity?.('Unduh', 'Unduh laporan', `Mengunduh laporan ${label} (${isExecutive ? 'PDF' : format}).`);
    setTimeout(() => setExported(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight text-white">
            Laporan Pantauan <span className="text-zinc-500">&amp; Export</span>
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            {isExecutive
              ? 'Unduh ringkasan pantauan eksekutif dalam format PDF.'
              : 'Buat dan export laporan ringkasan isu, sentimen, dan topik dalam format PDF atau Excel.'}
          </p>
        </div>

        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          Export {isExecutive ? 'Ringkasan PDF' : format}
        </button>
      </div>

      {exported && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#B4F056]/30 bg-[#B4F056]/10 px-4 py-3 text-xs text-[#B4F056]">
          <CheckCircle2 className="h-4 w-4" />
          Laporan <strong>{REPORT_TYPES.find((r) => r.id === reportType)?.label}</strong> ({isExecutive ? 'PDF' : format}) berhasil dibuat dan siap diunduh.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Report Configurator (SMA-70) */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.07] bg-[#121218] p-5 space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-300">Jenis Laporan</label>
            <div className="space-y-2">
              {REPORT_TYPES.map((rt) => (
                <button
                  key={rt.id}
                  onClick={() => setReportType(rt.id)}
                  disabled={isExecutive && rt.id !== 'issue-summary'}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    reportType === rt.id
                      ? 'border-[#7C5CFC] bg-[#7C5CFC]/10'
                      : isExecutive
                      ? 'border-white/5 bg-[#09090D]/50 opacity-40 cursor-not-allowed'
                      : 'border-white/[0.07] bg-[#09090D] hover:border-white/15 cursor-pointer'
                  }`}
                >
                  <div className="text-xs font-semibold text-white">{rt.label}</div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">{rt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Isu Pantauan</label>
              <select
                value={selectedIssue}
                onChange={(e) => setSelectedIssue(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-white outline-none focus:border-[#7C5CFC]"
              >
                <option value="all">Semua Isu</option>
                {INITIAL_ISSUES.map((i) => (
                  <option key={i.id} value={i.name}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Periode</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-white">
                <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full bg-transparent outline-none"
                >
                  <option value="24h">24 Jam Terakhir</option>
                  <option value="7d">7 Hari Terakhir</option>
                  <option value="30d">30 Hari Terakhir</option>
                </select>
              </div>
            </div>
          </div>

          {!isExecutive && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Format Export</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'PDF', icon: FileText, label: 'Dokumen PDF' },
                  { id: 'Excel', icon: FileSpreadsheet, label: 'Spreadsheet (.xlsx)' },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setFormat(f.id)}
                      className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-medium transition cursor-pointer ${
                        format === f.id
                          ? 'bg-white text-[#09090D] font-semibold'
                          : 'border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Report Document Preview */}
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.07] bg-[#121218] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <div>
              <span className="text-[10px] font-mono-num uppercase tracking-wider text-[#C4B5FD]">
                Pratinjau Dokumen · {isExecutive ? 'PDF' : format}
              </span>
              <h2 className="font-display text-lg font-semibold text-white mt-0.5">
                {REPORT_TYPES.find((r) => r.id === reportType)?.label} — NusaPay Fintech
              </h2>
            </div>
            <span className="rounded-full border border-white/10 bg-[#1A1A23] px-3 py-1 text-[11px] text-zinc-300 font-mono-num">
              26 Nov – 02 Des 2026
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/[0.06] bg-[#09090D] p-3.5">
              <div className="text-[11px] text-zinc-500">Total Post</div>
              <div className="font-mono-num mt-1 text-xl font-semibold text-white">18,420</div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#09090D] p-3.5">
              <div className="text-[11px] text-zinc-500">Sentimen Positif</div>
              <div className="font-mono-num mt-1 text-xl font-semibold text-[#B4F056]">46.2%</div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#09090D] p-3.5">
              <div className="text-[11px] text-zinc-500">Sentimen Negatif</div>
              <div className="font-mono-num mt-1 text-xl font-semibold text-rose-400">21.4%</div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-medium text-zinc-300">Ringkasan Isu Teratas</div>
            {INITIAL_ISSUES.slice(0, 3).map((iss) => (
              <div
                key={iss.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#09090D] px-4 py-2.5 text-xs"
              >
                <span className="font-medium text-white">{iss.name}</span>
                <div className="flex items-center gap-4 font-mono-num">
                  <span className="text-zinc-400">{iss.posts7d.toLocaleString()} post</span>
                  <span className={iss.negativePct > 40 ? 'text-rose-400' : 'text-[#B4F056]'}>
                    {iss.negativePct}% neg
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
