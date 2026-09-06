import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Edit3, 
  Trash2, 
  Shield, 
  ShieldCheck, 
  KeyRound, 
  Phone, 
  Mail, 
  X, 
  Save, 
  CheckCircle2,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { StaffRole, StaffUser } from '../../types';
import { StorageService } from '../../services/storage';

interface StaffManagementTabProps {
  currentStaffUser: StaffUser | null;
  onRefreshData?: () => void;
}

export const StaffManagementTab: React.FC<StaffManagementTabProps> = ({ 
  currentStaffUser,
  onRefreshData 
}) => {
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>(() => StorageService.getStaffUsers());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<StaffRole>('technician');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop');

  const isOwner = currentStaffUser?.role === 'owner';

  const refreshStaff = () => {
    const list = StorageService.getStaffUsers();
    setStaffUsers(list);
    if (onRefreshData) onRefreshData();
  };

  const getRoleBadge = (r: StaffRole) => {
    switch (r) {
      case 'owner':
        return { label: 'Owner & Super Admin', bg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' };
      case 'lead_tech':
        return { label: 'Lead Hardware Specialist', bg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30' };
      case 'technician':
        return { label: 'Teknisi Servis', bg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' };
      case 'frontdesk':
        return { label: 'Frontdesk & Kasir', bg: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30' };
      default:
        return { label: 'Staf', bg: 'bg-neutral-500/15 text-neutral-600 dark:text-neutral-400 border-neutral-500/30' };
    }
  };

  const resetForm = () => {
    setName('');
    setUsername('');
    setEmail('');
    setPhone('');
    setRole('technician');
    setPassword('');
    setAvatarUrl('https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop');
    setEditingId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: StaffUser) => {
    setEditingId(user.id);
    setName(user.name);
    setUsername(user.username);
    setEmail(user.email);
    setPhone(user.phone || '');
    setRole(user.role);
    setPassword(user.password || '');
    setAvatarUrl(user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) return;

    const roleInfo = getRoleBadge(role);

    const payload: Omit<StaffUser, 'id'> = {
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase() || `${username.trim().toLowerCase()}@lutechpadang.com`,
      phone: phone.trim() || '0858-0578-6626',
      role,
      roleLabel: roleInfo.label,
      password: password.trim() || 'admin123',
      avatarUrl: avatarUrl.trim(),
      lastLogin: 'Baru ditambahkan'
    };

    if (editingId) {
      StorageService.updateStaffUser(editingId, payload);
    } else {
      StorageService.addStaffUser(payload);
    }

    setIsModalOpen(false);
    resetForm();
    refreshStaff();
  };

  const handleDelete = (id: string, staffName: string) => {
    if (staffUsers.length <= 1) {
      alert('Tidak dapat menghapus akun terakhir! Minimal harus ada 1 akun pengelola workshop.');
      return;
    }
    if (window.confirm(`Hapus akses staf: "${staffName}"?`)) {
      const ok = StorageService.deleteStaffUser(id);
      if (ok) {
        refreshStaff();
      } else {
        alert('Gagal menghapus akun staf.');
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <div>
          <h2 className="font-heading font-black text-lg text-neutral-950 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" />
            <span>Manajemen Staf & Akses Workshop</span>
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Kelola akun tim teknisi, lead teknisi, dan kasir frontdesk. Hanya Owner yang berhak menambah atau mengubah kredensial staf.
          </p>
        </div>

        {isOwner && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Akun Staf Baru</span>
          </button>
        )}
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staffUsers.map((user) => {
          const badge = getRoleBadge(user.role);
          const isCurrentUser = currentStaffUser?.id === user.id;

          return (
            <div
              key={user.id}
              className={`p-5 rounded-2xl bg-white dark:bg-neutral-900 border transition-all flex flex-col justify-between space-y-4 shadow-xs ${
                isCurrentUser 
                  ? 'border-amber-500/60 ring-2 ring-amber-500/20' 
                  : 'border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img 
                      src={user.avatarUrl} 
                      alt={user.name} 
                      className="w-12 h-12 rounded-xl object-cover border border-neutral-200 dark:border-neutral-700 shadow-xs"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-heading font-bold text-sm text-neutral-900 dark:text-white">
                          {user.name}
                        </h3>
                        {isCurrentUser && (
                          <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-neutral-950 text-[9px] font-black">
                            Anda
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-neutral-500">@{user.username}</p>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.bg}`}>
                    {user.roleLabel}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                    <span>{user.phone || 'Nomor telepon belum diatur'}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <KeyRound className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Sandi: ••••••••</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons for Owner */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
                {isOwner && (
                  <>
                    <button
                      onClick={() => handleOpenEdit(user)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                      <span>Edit</span>
                    </button>

                    {user.id !== currentStaffUser?.id && (
                      <button
                        onClick={() => handleDelete(user.id, user.name)}
                        className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Add / Edit Staff */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-black/30">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                </div>
                <h3 className="font-heading font-black text-base text-neutral-950 dark:text-white">
                  {editingId ? 'Edit Akun Staf' : 'Tambah Akun Staf Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Nama Lengkap *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Admin LUTECH"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Username Login *</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                    placeholder="Contoh: admin"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Email Staf</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@lutechpadang.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Nomor WhatsApp Staf</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0858-0578-6626"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Hak Akses / Peran</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffRole)}
                    className="w-full px-3 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="owner">Owner (Hak Penuh & Kredensial)</option>
                    <option value="lead_tech">Lead Hardware Specialist</option>
                    <option value="technician">Teknisi Servis</option>
                    <option value="frontdesk">Frontdesk & Kasir</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Kata Sandi Baru *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan sandi..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">URL Foto Profil / Avatar</label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Akun Staf</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
