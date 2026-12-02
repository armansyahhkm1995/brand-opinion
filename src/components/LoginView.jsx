import React, { useState } from 'react';
import { Eye, EyeOff, Check, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function LoginView({ onLogin }) {
  const [email, setEmail] = useState('arman@brandopinion.id');
  const [password, setPassword] = useState('••••••••••••');
  const [showPass, setShowPass] = useState(false);
  const [humanVerified, setHumanVerified] = useState(true);
  const [selectedRole, setSelectedRole] = useState('Admin');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!humanVerified) return;
    onLogin(selectedRole);
  };

  return (
    <div className="min-h-screen bg-[#09090D] text-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Subtle Ambient Violet Glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[600px] rounded-full bg-[#7C5CFC]/15 blur-[120px]" />

      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#121218] lg:grid-cols-12 shadow-2xl">
        {/* Left Hero Panel (Non-RRI Brand Opinion) */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-gradient-to-br from-[#19162B] via-[#121218] to-[#0D0D12] p-8 border-b lg:border-b-0 lg:border-r border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-[#5B3CC4] via-[#8B6FFF] to-[#E4E4E7] shadow-[0_0_20px_rgba(124,92,252,0.5)]" />
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              Brand Opinion
            </span>
          </div>

          <div className="my-10 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7C5CFC]/30 bg-[#7C5CFC]/10 px-3 py-1 text-[11px] font-medium text-[#C4B5FD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B4F056]" />
              Social Media Listener Platform
            </div>
            <h1 className="font-display text-3xl font-medium tracking-tight text-white leading-snug">
              Listen to public sentiment.{' '}
              <span className="text-zinc-500">Act before issues escalate.</span>
            </h1>
            <p className="text-xs leading-relaxed text-zinc-400">
              Pemantauan percakapan publik terpusat lintas Threads, X, dan Instagram dengan analisis sentimen Bahasa Indonesia &amp; deteksi lonjakan isu.
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono-num">
            <span>Brand Opinion v1.0</span>
            <span>Obsidian UI</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 p-8 space-y-5 flex flex-col justify-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">Selamat datang</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Masuk menggunakan email kerja Anda untuk mengakses workspace.
            </p>
          </div>

          {/* Role Quick-Switch for Portfolio Demo */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-zinc-400">Simulasi Peran (PRD Access Matrix)</label>
            <div className="grid grid-cols-3 gap-1.5 rounded-full border border-white/[0.08] bg-[#09090D] p-1">
              {['Admin', 'Analyst', 'Executive'].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setSelectedRole(r)}
                  className={`rounded-full py-1.5 text-xs font-medium transition cursor-pointer ${
                    selectedRole === r
                      ? 'bg-white text-[#09090D] font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-xs font-medium text-zinc-300">
                Email pengguna <span className="text-rose-400">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.com"
                className="w-full rounded-xl border border-white/10 bg-[#1A1A23] px-3.5 py-2.5 text-xs text-white outline-none placeholder:text-zinc-500 focus:border-[#7C5CFC]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-pass" className="text-xs font-medium text-zinc-300">
                Kata sandi <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-pass"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#1A1A23] px-3.5 py-2.5 pr-10 text-xs text-white outline-none focus:border-[#7C5CFC]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Human Verification (Turnstile-style) */}
            <button
              type="button"
              onClick={() => setHumanVerified((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#16161E] px-3.5 py-3 text-left transition hover:border-white/20 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                    humanVerified
                      ? 'border-[#B4F056] bg-[#B4F056] text-[#09090D]'
                      : 'border-zinc-600 bg-transparent'
                  }`}
                >
                  {humanVerified && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                </span>
                <span className="text-xs text-zinc-300">Verify you are human</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5 text-[#7C5CFC]" />
                Protected
              </span>
            </button>
          </div>

          <button
            type="submit"
            disabled={!humanVerified}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 disabled:opacity-40 transition cursor-pointer"
          >
            <span>Masuk ke Workspace</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
