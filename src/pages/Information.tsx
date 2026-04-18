import { useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { getEmployee, updateEmployee, changePassword } from '@/api/employees';
import { Mail, Phone, Building, Briefcase, Lock, Edit2, Check, X, AlertCircle, Camera } from 'lucide-react';
import { formatDate, getInitials } from '@/utils/format';

const MAX_BASE64_BYTES = 1024 * 1024; // 1 MB — matches server limit

export default function Information() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const employeeId = user!.employeeId;

  const { data: employee, isLoading, isError } = useQuery({
    queryKey: ['employee', employeeId],
    queryFn: () => getEmployee(employeeId),
  });

  // ── phone edit ──────────────────────────────────────────────────────────────
  const [editPhone, setEditPhone] = useState(false);
  const [phone, setPhone] = useState('');

  const updatePhoneMutation = useMutation({
    mutationFn: () => updateEmployee(employeeId, { phoneNumber: phone }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee', employeeId] });
      setEditPhone(false);
    },
  });

  // ── profile picture ─────────────────────────────────────────────────────────
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [picPreview, setPicPreview] = useState<string | null>(null);
  const [picError, setPicError] = useState('');

  const updatePicMutation = useMutation({
    mutationFn: (profilePic: string) => updateEmployee(employeeId, { profilePic }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employee', employeeId] });
      setPicPreview(null);
      setPicError('');
    },
    onError: (err: unknown) => {
      const details = (err as { response?: { data?: { error?: { details?: { message: string }[] } } } })
        .response?.data?.error?.details;
      const msg = details?.[0]?.message
        ?? (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
        ?? 'Failed to update profile picture';
      setPicError(msg);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!fileInputRef.current) return;
    fileInputRef.current.value = '';
    setPicError('');

    if (!file) return;
    if (!['image/png', 'image/jpeg'].includes(file.type)) {
      setPicError('Only PNG and JPEG images are allowed');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      // extract base64 payload and check size
      const base64 = dataUrl.split(',')[1] ?? '';
      if (base64.length > MAX_BASE64_BYTES) {
        setPicError('Image is too large. Maximum size is 1 MB');
        return;
      }
      setPicPreview(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const savePic = () => {
    if (picPreview) updatePicMutation.mutate(picPreview);
  };

  const cancelPic = () => {
    setPicPreview(null);
    setPicError('');
  };

  // ── password ────────────────────────────────────────────────────────────────
  const [pwForm, setPwForm] = useState({ old: '', newPw: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  const pwMutation = useMutation({
    mutationFn: () =>
      changePassword(employeeId, { oldPassword: pwForm.old, newPassword: pwForm.newPw }),
    onSuccess: () => {
      setPwSuccess(true);
      setPwForm({ old: '', newPw: '', confirm: '' });
      setTimeout(() => setPwSuccess(false), 4000);
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } }).response
        ?.data?.error?.message;
      setPwError(msg ?? 'Failed to change password');
    },
  });

  const handlePwSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPw !== pwForm.confirm) { setPwError('New passwords do not match'); return; }
    if (pwForm.newPw.length < 6) { setPwError('Password must be at least 6 characters'); return; }
    pwMutation.mutate();
  };

  // ── render ──────────────────────────────────────────────────────────────────
  if (isLoading) return <InfoSkeleton />;
  if (isError) return (
    <div className="flex flex-col items-center gap-3 py-16 text-slate-400">
      <AlertCircle size={40} />
      <p>Failed to load profile</p>
    </div>
  );

  const avatarSrc = picPreview ?? employee?.profilePic ?? null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Information</h1>
        <p className="text-slate-500 text-sm mt-0.5">View and update your profile</p>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 flex items-center gap-5">

          {/* Avatar with camera overlay */}
          <div className="relative flex-shrink-0 group">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-full border-2 border-white/40 overflow-hidden cursor-pointer bg-white/20 flex items-center justify-center"
            >
              {avatarSrc ? (
                <img src={avatarSrc} alt="profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-2xl font-bold">
                  {getInitials(employee?.name ?? '?')}
                </span>
              )}
            </div>
            {/* camera badge */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md border border-slate-200 hover:bg-slate-50 transition-colors"
              title="Change photo"
            >
              <Camera size={13} className="text-slate-600" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-white">{employee?.name}</h2>
            <p className="text-blue-100 text-sm">{employee?.position}</p>

            {/* Preview actions */}
            {picPreview && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={savePic}
                  disabled={updatePicMutation.isPending}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-50 disabled:opacity-60 transition-colors"
                >
                  <Check size={13} />
                  {updatePicMutation.isPending ? 'Saving...' : 'Save Photo'}
                </button>
                <button
                  onClick={cancelPic}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 text-white rounded-lg text-xs font-semibold hover:bg-white/30 transition-colors"
                >
                  <X size={13} />
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* pic error */}
        {picError && (
          <div className="mx-6 mt-4 flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2.5 rounded-lg">
            <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />{picError}
          </div>
        )}

        {/* Details grid */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <InfoRow icon={Mail} label="Email" value={employee?.email} />
          <InfoRow icon={Building} label="Department" value={employee?.departmentId} />
          <InfoRow icon={Briefcase} label="Position" value={employee?.position} />

          {editPhone ? (
            <div>
              <p className="text-xs text-slate-400 mb-1">Phone Number</p>
              <div className="flex gap-2">
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button onClick={() => updatePhoneMutation.mutate()} disabled={updatePhoneMutation.isPending}
                  className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-60">
                  <Check size={15} />
                </button>
                <button onClick={() => setEditPhone(false)}
                  className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200">
                  <X size={15} />
                </button>
              </div>
            </div>
          ) : (
            <InfoRow
              icon={Phone}
              label="Phone Number"
              value={employee?.phoneNumber || 'Not set'}
              action={
                <button onClick={() => { setPhone(employee?.phoneNumber ?? ''); setEditPhone(true); }}
                  className="text-blue-500 hover:text-blue-700 mt-1 ml-auto">
                  <Edit2 size={13} />
                </button>
              }
            />
          )}
        </div>

        <div className="px-6 pb-4 text-xs text-slate-400 border-t border-slate-100 pt-3">
          Member since {formatDate(employee?.createdAt)}
        </div>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock size={18} className="text-slate-500" />
          <h3 className="font-semibold text-slate-800">Change Password</h3>
        </div>
        <form onSubmit={handlePwSubmit} className="space-y-4">
          {pwError && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2.5 rounded-lg">{pwError}</div>
          )}
          {pwSuccess && (
            <div className="text-sm text-green-700 bg-green-50 border border-green-200 px-3 py-2.5 rounded-lg">Password changed successfully!</div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Current Password</label>
            <input type="password" value={pwForm.old} onChange={(e) => setPwForm((p) => ({ ...p, old: e.target.value }))} required
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
              <input type="password" value={pwForm.newPw} onChange={(e) => setPwForm((p) => ({ ...p, newPw: e.target.value }))} required minLength={6}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm Password</label>
              <input type="password" value={pwForm.confirm} onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))} required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <button type="submit" disabled={pwMutation.isPending}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors">
            {pwMutation.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, action }: {
  icon: React.ElementType; label: string; value?: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon size={14} className="text-slate-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-400 mb-0.5">{label}</p>
        <p className="text-sm font-medium text-slate-700 truncate">{value || '-'}</p>
      </div>
      {action}
    </div>
  );
}

function InfoSkeleton() {
  return (
    <div className="max-w-2xl space-y-6 animate-pulse">
      <div className="h-8 w-48 bg-slate-200 rounded" />
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="h-36 bg-slate-200" />
        <div className="p-6 grid grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 bg-slate-100 rounded-lg" />)}
        </div>
      </div>
    </div>
  );
}
