import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  RotateCcw,
  X,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import { INITIAL_USERS, INITIAL_ISSUES } from '../data/mockData';

const ROLE_STYLE = {
  Admin: 'border-[#7C5CFC]/40 bg-[#7C5CFC]/15 text-[#C4B5FD]',
  Analyst: 'border-[#B4F056]/30 bg-[#B4F056]/15 text-[#B4F056]',
  Executive: 'border-white/15 bg-[#1A1A23] text-zinc-200',
};

export default function UsersView({ onLogActivity }) {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [detailUser, setDetailUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const openNewUser = () => {
    setEditingUser({
      id: `u-${Date.now()}`,
      name: '',
      email: '',
      password: '',
      role: 'Analyst',
      status: 'Active',
      access: 'Semua Topik',
      isNew: true,
    });
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    if (!editingUser.name.trim() || !editingUser.email.trim()) return;
    const { isNew, password, ...clean } = editingUser;
    setUsers((prev) => {
      const exists = prev.some((u) => u.id === clean.id);
      if (exists) return prev.map((u) => (u.id === clean.id ? clean : u));
      return [clean, ...prev];
    });
    setEditingUser(null);
    const msg = isNew
      ? `Menambahkan akun baru: ${clean.name} dengan peran ${clean.role}.`
      : `Memperbarui data pengguna ${clean.name} (peran: ${clean.role}, status: ${clean.status}).`;
    showToast(msg);
    onLogActivity?.(
      isNew ? 'Tambah' : 'Perbarui',
      isNew ? 'Tambah pengguna' : 'Perbarui pengguna',
      msg
    );
  };

  const confirmDelete = () => {
    if (!deletingUser) return;
    setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id));
    const msg = `Menghapus / menonaktifkan akses sistem untuk pengguna ${deletingUser.name}.`;
    showToast(msg);
    onLogActivity?.('Nonaktifkan', 'Nonaktifkan pengguna', msg);
    setDeletingUser(null);
  };

  const getInitials = (name) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white">Manajemen Pengguna</h2>
          <p className="text-xs text-zinc-400">
            Kelola akun pengguna, peran akses, dan pembatasan topik pantauan.
          </p>
        </div>

        <button
          onClick={openNewUser}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 transition cursor-pointer"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Tambah Pengguna Baru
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

      {/* Filter Bar (Search + Role + Status + Reset Filter) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121218] p-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs min-w-[220px] flex-1 max-w-sm">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email pengguna..."
              className="w-full bg-transparent text-white outline-none placeholder:text-zinc-500"
            />
          </div>

          <select
            aria-label="Filter peran"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">Semua peran</option>
            <option value="Admin">Admin</option>
            <option value="Analyst">Analyst</option>
            <option value="Executive">Executive</option>
          </select>

          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090D] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-[#7C5CFC] cursor-pointer"
          >
            <option value="all">Semua status</option>
            <option value="Active">Aktif</option>
            <option value="Inactive">Nonaktif</option>
          </select>
        </div>

        <button
          onClick={() => {
            setSearch('');
            setRoleFilter('all');
            setStatusFilter('all');
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Filter
        </button>
      </div>

      {/* 2-Column Card Grid of Users */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-white/[0.07] bg-[#121218] p-10 text-center text-xs text-zinc-500">
            Tidak ada pengguna yang cocok dengan filter.
          </div>
        ) : (
          filtered.map((user) => (
            <div
              key={user.id}
              className="rounded-2xl border border-white/[0.07] bg-[#121218] p-5 flex flex-col justify-between hover:border-white/15 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C5CFC] to-[#3B2878] text-xs font-semibold text-white">
                    {getInitials(user.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-white">{user.name}</div>
                    <div className="truncate text-xs text-zinc-400">{user.email}</div>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium shrink-0 ${
                    user.status === 'Active'
                      ? 'bg-[#B4F056]/15 text-[#B4F056]'
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {user.status === 'Active' ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      ROLE_STYLE[user.role] || ROLE_STYLE.Executive
                    }`}
                  >
                    <Shield className="h-3 w-3" />
                    {user.role}
                  </span>
                  <span className="text-[11px] text-zinc-400">· {user.access}</span>
                </div>

                {/* 3 Figma Actions: Detail, Edit, Delete */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setDetailUser(user)}
                    title="Detail Pengguna"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-white/25 hover:text-white transition cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setEditingUser({ ...user, password: '', isNew: false })}
                    title="Perbarui Pengguna"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-300 hover:border-[#7C5CFC] hover:text-white transition cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingUser(user)}
                    title="Hapus Pengguna"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#1A1A23] text-zinc-400 hover:border-rose-500/50 hover:text-rose-400 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal 1: Detail Pengguna */}
      {detailUser && (
        <div
          onClick={() => setDetailUser(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <h2 className="font-display text-base font-semibold text-white">Detail Pengguna</h2>
              <button
                onClick={() => setDetailUser(null)}
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="text-zinc-500">Nama Pengguna</div>
                <div className="text-sm font-medium text-white mt-0.5">{detailUser.name}</div>
              </div>
              <div>
                <div className="text-zinc-500">Email Pengguna</div>
                <div className="text-zinc-200 mt-0.5">{detailUser.email}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="text-zinc-500">Peran</div>
                  <div className="text-white font-medium mt-0.5">{detailUser.role}</div>
                </div>
                <div>
                  <div className="text-zinc-500">Status Akun</div>
                  <div className={`mt-0.5 font-medium ${detailUser.status === 'Active' ? 'text-[#B4F056]' : 'text-zinc-400'}`}>
                    {detailUser.status === 'Active' ? 'Aktif' : 'Nonaktif'}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-zinc-500">Akses Topik Pantauan</div>
                <div className="text-zinc-200 mt-0.5">{detailUser.access}</div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-4">
              <button
                onClick={() => {
                  const target = detailUser;
                  setDetailUser(null);
                  setEditingUser({ ...target, password: '', isNew: false });
                }}
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
              >
                Perbarui Pengguna
              </button>
              <button
                onClick={() => setDetailUser(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Tambah / Perbarui Pengguna */}
      {editingUser && (
        <div
          onClick={() => setEditingUser(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveUser}
            className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  {editingUser.isNew ? 'Tambah Pengguna Baru' : 'Perbarui Pengguna'}
                </h2>
                <p className="text-xs text-zinc-400">
                  Lengkapi data akun, peran, dan akses topik pantauan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-zinc-300">Nama Pengguna</label>
                <input
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  placeholder="Nama lengkap..."
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-zinc-300">Email Pengguna</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  placeholder="nama@perusahaan.com"
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-zinc-300">
                  {editingUser.isNew ? 'Kata Sandi' : 'Kata Sandi Baru (opsional)'}
                </label>
                <input
                  type="password"
                  required={editingUser.isNew}
                  value={editingUser.password}
                  onChange={(e) => setEditingUser({ ...editingUser, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3.5 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-300">Peran Pengguna</label>
                  <select
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Analyst">Analyst</option>
                    <option value="Executive">Executive</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-300">Akses Topik Pantauan</label>
                  <select
                    value={editingUser.access}
                    onChange={(e) => setEditingUser({ ...editingUser, access: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#09090D] px-3 py-2.5 text-white outline-none focus:border-[#7C5CFC]"
                  >
                    <option value="Semua Topik">Semua Topik</option>
                    {INITIAL_ISSUES.map((iss) => (
                      <option key={iss.id} value={`Khusus: ${iss.name}`}>
                        Khusus: {iss.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setEditingUser({
                    ...editingUser,
                    status: editingUser.status === 'Active' ? 'Inactive' : 'Active',
                  })
                }
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#09090D] px-3.5 py-2 text-zinc-200 cursor-pointer"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    editingUser.status === 'Active' ? 'bg-[#B4F056]' : 'bg-zinc-500'
                  }`}
                />
                {editingUser.status === 'Active' ? 'Status Akun: Aktif' : 'Status Akun: Nonaktif'}
              </button>
            </div>

            <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-4">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#09090D] hover:bg-zinc-200 cursor-pointer"
              >
                Simpan Pengguna
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: Hapus Pengguna */}
      {deletingUser && (
        <div
          onClick={() => setDeletingUser(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121218] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">Hapus Pengguna</h2>
              <button
                onClick={() => setDeletingUser(null)}
                className="rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-zinc-300">
              Apakah Anda yakin ingin menghapus pengguna{' '}
              <strong>&quot;{deletingUser.name}&quot;</strong> ({deletingUser.email})?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingUser(null)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Hapus Pengguna
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
