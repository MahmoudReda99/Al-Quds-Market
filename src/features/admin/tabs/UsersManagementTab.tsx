import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  UserCheck,
  Plus,
  Lock,
  Unlock,
  Key,
  Trash2,
  Search,
  Check,
  X,
  Mail,
} from 'lucide-react';
import { useAdminStore } from '../adminStore';
import type { StaffUser, UserStaffRole } from '../types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

export default function UsersManagementTab() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const staffUsers = useAdminStore((s) => s.staffUsers);
  const addStaffUser = useAdminStore((s) => s.addStaffUser);
  const toggleLockUser = useAdminStore((s) => s.toggleLockUser);
  const updateUserPassword = useAdminStore((s) => s.updateUserPassword);
  const removeStaffUser = useAdminStore((s) => s.removeStaffUser);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserStaffRole | 'all'>('all');

  // Add User Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserStaffRole>('operator');
  const [newPassword, setNewPassword] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  // Change Password Modal State
  const [passwordTargetUser, setPasswordTargetUser] = useState<StaffUser | null>(null);
  const [newPassInput, setNewPassInput] = useState('');
  const [confirmPassInput, setConfirmPassInput] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Filtered staff list
  const filteredUsers = useMemo(() => {
    return staffUsers.filter((u) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const mName = u.full_name?.toLowerCase().includes(q);
        const mUser = u.username?.toLowerCase().includes(q);
        const mPhone = u.phone?.includes(q);
        const mEmail = u.email?.toLowerCase().includes(q);
        if (!mName && !mUser && !mPhone && !mEmail) return false;
      }
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      return true;
    });
  }, [staffUsers, searchQuery, roleFilter]);

  const handleOpenAddModal = () => {
    setNewFullName('');
    setNewUsername('');
    setNewPhone('');
    setNewEmail('');
    setNewRole('operator');
    setNewPassword('');
    setAddError(null);
    setIsAddModalOpen(true);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);

    if (!newFullName.trim() || !newUsername.trim() || !newPhone.trim()) {
      setAddError(isAr ? 'يرجى استكمال جميع الحقول الإلزامية' : 'Please fill all required fields');
      return;
    }

    if (newPassword.length < 6) {
      setAddError(isAr ? 'يجب أن لا تقل كلمة المرور عن 6 أحرف' : 'Password must be at least 6 characters');
      return;
    }

    // Check duplicate username
    if (staffUsers.some((u) => u.username.toLowerCase() === newUsername.trim().toLowerCase())) {
      setAddError(isAr ? 'اسم المستخدم مستخدم بالفعل' : 'Username is already taken');
      return;
    }

    addStaffUser({
      full_name: newFullName.trim(),
      username: newUsername.trim(),
      phone: newPhone.trim(),
      email: newEmail.trim() || `${newUsername.trim().toLowerCase()}@alqudsmarket.com`,
      role: newRole,
    });

    setIsAddModalOpen(false);
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (!passwordTargetUser) return;
    if (newPassInput.length < 6) {
      setPasswordError(isAr ? 'كلمة المرور يجب أن تتكون من 6 أحرف على الأقل' : 'Password must be at least 6 characters');
      return;
    }
    if (newPassInput !== confirmPassInput) {
      setPasswordError(isAr ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match');
      return;
    }

    updateUserPassword(passwordTargetUser.id, newPassInput);
    setPasswordSuccess(true);
    setTimeout(() => {
      setPasswordSuccess(false);
      setPasswordTargetUser(null);
      setNewPassInput('');
      setConfirmPassInput('');
    }, 1500);
  };

  const handleDeleteUser = (u: StaffUser) => {
    if (staffUsers.length <= 1) {
      alert(isAr ? 'لا يمكن حذف آخر مدير للنظام' : 'Cannot delete the only admin user');
      return;
    }
    const msg = isAr
      ? `هل أنت متأكد من حذف حساب "${u.full_name}"؟`
      : `Are you sure you want to delete "${u.full_name}"?`;
    if (window.confirm(msg)) {
      removeStaffUser(u.id);
    }
  };

  const getRoleBadge = (role: UserStaffRole) => {
    switch (role) {
      case 'admin':
        return {
          label: isAr ? 'مدير نظام (Admin)' : 'Admin',
          badge: 'bg-rose-100 text-rose-800 border-rose-200',
        };
      case 'operator':
        return {
          label: isAr ? 'مشغل تجهيز (Operator)' : 'Operator',
          badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        };
      case 'guest':
        return {
          label: isAr ? 'زائر / مؤقت (Guest)' : 'Guest / Staff',
          badge: 'bg-surface-subtle text-foreground-muted border-surface-border',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls: Search, Role Filter, Add Button */}
      <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute start-3.5 top-1/2 -translate-y-1/2 text-foreground-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث بالاسم، اسم المستخدم، أو الهاتف...' : 'Search users...'}
              className="w-full rounded-2xl border border-surface-border bg-surface-muted/40 py-2.5 ps-10 pe-4 text-xs text-foreground placeholder:text-foreground-subtle focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-surface-border p-1 bg-surface-muted/50 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setRoleFilter('all')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  roleFilter === 'all' ? 'bg-white shadow-xs font-bold text-foreground' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'الكل' : 'All'} ({staffUsers.length})
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('admin')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  roleFilter === 'admin' ? 'bg-white shadow-xs font-bold text-rose-800' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'المدراء' : 'Admins'}
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter('operator')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  roleFilter === 'operator' ? 'bg-white shadow-xs font-bold text-indigo-800' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'المشغلين' : 'Operators'}
              </button>
            </div>

            <Button
              onClick={handleOpenAddModal}
              className="px-4 py-2 text-xs font-bold shadow-sm flex items-center gap-1.5"
            >
              <Plus size={15} />
              <span>{isAr ? 'إضافة مستخدم جديد' : 'Add User'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-3xl border border-surface-border bg-white shadow-card overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-foreground-muted">
            <UserCheck size={40} className="mx-auto text-foreground-subtle mb-3" />
            <h3 className="text-base font-bold text-foreground">
              {isAr ? 'لا يوجد مستخدمين مطابقين' : 'No users found'}
            </h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-surface-muted/50 border-b border-surface-border text-foreground-muted text-xs">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'المستخدم' : 'User'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'اسم المستخدم' : 'Username'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'رقم الهاتف' : 'Phone'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'الصلاحية والوظيفة' : 'Role'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'حالة الحساب' : 'Account Status'}</th>
                  <th className="py-3 px-4 text-end font-semibold">{isAr ? 'الإجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredUsers.map((u) => {
                  const roleBadge = getRoleBadge(u.role);

                  return (
                    <tr key={u.id} className="hover:bg-surface-muted/20 transition-colors">
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-brand-700 font-bold border border-surface-border">
                            {u.full_name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-foreground">{u.full_name}</p>
                            <p className="text-[11px] text-foreground-muted flex items-center gap-1 mt-0.5">
                              <Mail size={11} />
                              <span>{u.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-foreground">
                        @{u.username}
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 font-semibold text-foreground" dir="ltr">
                        {u.phone}
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={cn(
                            'inline-block px-2.5 py-1 rounded-full text-xs font-bold border',
                            roleBadge.badge
                          )}
                        >
                          {roleBadge.label}
                        </span>
                      </td>

                      {/* Lock / Unlock Status */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => toggleLockUser(u.id)}
                          className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all shadow-2xs',
                            u.is_locked
                              ? 'bg-red-100 text-red-800 hover:bg-red-200 border border-red-200'
                              : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-200'
                          )}
                          title={isAr ? 'اضغط لقفل أو فتح الحساب' : 'Click to lock/unlock'}
                        >
                          {u.is_locked ? <Lock size={12} /> : <Unlock size={12} />}
                          <span>{u.is_locked ? (isAr ? 'حساب مغلق' : 'Locked') : (isAr ? 'حساب نشط' : 'Active')}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Change Password Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setPasswordTargetUser(u);
                              setNewPassInput('');
                              setConfirmPassInput('');
                              setPasswordError(null);
                              setPasswordSuccess(false);
                            }}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-surface-border text-foreground hover:bg-surface-muted hover:border-brand-400 transition-colors text-xs font-semibold"
                            title={isAr ? 'تغيير كلمة المرور' : 'Change password'}
                          >
                            <Key size={13} className="text-amber-600" />
                            <span className="hidden sm:inline">{isAr ? 'تغيير كلمة المرور' : 'Password'}</span>
                          </button>

                          {/* Delete User */}
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                            title={isAr ? 'حذف المستخدم' : 'Delete user'}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal 1: Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-surface-border space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-foreground">
                    {isAr ? 'إضافة مستخدم جديد للنظام' : 'Add New Staff User'}
                  </h3>
                  <p className="text-xs text-foreground-muted">
                    {isAr ? 'إنشاء حساب جديد للمدير أو مسؤول العمليات' : 'Create an admin or operator account'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-xl p-1.5 text-foreground-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            {addError && (
              <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                {addError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'الاسم الكامل' : 'Full Name'} *
                </label>
                <Input
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  placeholder={isAr ? 'مثال: أحمد عبد الله' : 'e.g. Ahmed Abdallah'}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'اسم المستخدم (Username)' : 'Username'} *
                  </label>
                  <Input
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="ahmed_staff"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'رقم الهاتف' : 'Phone Number'} *
                  </label>
                  <Input
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="01012345678"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <Input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="ahmed@alqudsmarket.com"
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'الصلاحية والوظيفة' : 'User Role'} *
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserStaffRole)}
                  className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs font-bold text-foreground focus:border-brand-600 focus:outline-none"
                >
                  <option value="operator">{isAr ? 'مشغل تجهيز وعمليات (Operator)' : 'Operator'}</option>
                  <option value="admin">{isAr ? 'مدير عام بصلاحيات كاملة (Admin)' : 'Admin'}</option>
                  <option value="guest">{isAr ? 'زائر / صلاحيات محدودة (Guest)' : 'Guest'}</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'كلمة المرور الأولية' : 'Initial Password'} *
                </label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="******"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-border">
                <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)}>
                  {isAr ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button type="submit" className="font-bold px-5">
                  {isAr ? 'إنشاء الحساب' : 'Create User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Change Password Modal */}
      {passwordTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-surface-border space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                  <Key size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-foreground">
                    {isAr ? 'تغيير كلمة المرور' : 'Change Password'}
                  </h3>
                  <p className="text-xs text-foreground-muted font-bold">
                    {passwordTargetUser.full_name} (@{passwordTargetUser.username})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPasswordTargetUser(null)}
                className="rounded-xl p-1.5 text-foreground-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            {passwordSuccess ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-2">
                <Check size={28} className="mx-auto text-emerald-600" />
                <p className="text-sm font-bold text-emerald-900">
                  {isAr ? 'تم تحديث كلمة المرور بنجاح!' : 'Password updated successfully!'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleChangePasswordSubmit} className="space-y-4 text-xs">
                {passwordError && (
                  <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                    {passwordError}
                  </div>
                )}

                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'كلمة المرور الجديدة' : 'New Password'} *
                  </label>
                  <Input
                    type="password"
                    value={newPassInput}
                    onChange={(e) => setNewPassInput(e.target.value)}
                    placeholder="******"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'} *
                  </label>
                  <Input
                    type="password"
                    value={confirmPassInput}
                    onChange={(e) => setConfirmPassInput(e.target.value)}
                    placeholder="******"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-border">
                  <Button type="button" variant="secondary" onClick={() => setPasswordTargetUser(null)}>
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </Button>
                  <Button type="submit" className="font-bold px-5 bg-amber-600 hover:bg-amber-700">
                    {isAr ? 'حفظ كلمة المرور' : 'Update Password'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
