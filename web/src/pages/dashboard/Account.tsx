import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Dialog,
  Field,
  Input,
  PageHeader,
  Panel,
  SectionHeader,
} from '../../components/ui';
import { IconLogout } from '../../components/icons';
import { useAuth } from '../../context/AuthProvider';
import { useToast } from '../../components/Toast';
import { ApiError, api } from '../../lib/api';

export default function Account() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!currentPassword) {
      setError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/api/auth/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.push('Password changed. Other sessions were signed out.', 'success');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not change your password.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setLoggingOut(true);
    try {
      await logout();
      setLogoutOpen(false);
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  async function exportData() {
    setExporting(true);
    try {
      const data = await api.get<Record<string, unknown>>('/api/auth/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'blackfram-account-export.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.push('Your personal data export is ready.', 'success');
    } catch (err) {
      toast.push(err instanceof ApiError ? err.message : 'Could not export your data.', 'error');
    } finally {
      setExporting(false);
    }
  }

  function openDeleteConfirm(e: FormEvent) {
    e.preventDefault();
    setDeleteError(null);
    if (deleteConfirm.trim() !== 'DELETE') {
      setDeleteError('Type DELETE to confirm account deletion.');
      return;
    }
    setDeleteModalOpen(true);
  }

  async function deleteAccount() {
    setDeleteError(null);
    setDeleting(true);
    try {
      await api.delete('/api/auth/account', {
        confirmation: deleteConfirm.trim(),
        password: deletePassword || undefined,
      });
      await logout();
      setDeleteModalOpen(false);
      toast.push('Your account has been permanently deleted.', 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      setDeleteModalOpen(false);
      setDeleteError(err instanceof ApiError ? err.message : 'Could not delete your account.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Settings"
        title="Account"
        description="How you sign in, security, and privacy controls."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          {/* Sign-in details */}
          <Panel className="p-6">
            <SectionHeader
              eyebrow="01 — Identity"
              title="Sign-in details"
              description="The address and role attached to this account."
            />
            <div className="mt-5 flex items-center gap-4 rounded-[10px] border border-border bg-bg px-4 py-4">
              <Avatar name={user?.email ?? '?'} size={44} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-text">{user?.email}</p>
                <p className="mt-0.5 text-xs text-text-muted">Signed in on this device</p>
              </div>
              <Badge tone="info" className="capitalize">
                {user?.role}
              </Badge>
            </div>
            <dl className="mt-4 divide-y divide-border text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="shrink-0 text-text-muted">Email</dt>
                <dd className="min-w-0 truncate text-right font-medium text-text">{user?.email}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-text-muted">Role</dt>
                <dd className="font-medium capitalize text-text">{user?.role}</dd>
              </div>
            </dl>
          </Panel>

          {/* Password */}
          <Panel className="p-6">
            <SectionHeader
              eyebrow="02 — Security"
              title="Change password"
              description="Changing it signs out every other session."
            />
            <form onSubmit={changePassword} noValidate className="mt-5 max-w-md space-y-4">
              {error && <Alert tone="danger">{error}</Alert>}
              <Field label="Current password" htmlFor="currentPassword">
                <Input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </Field>
              <Field label="New password" htmlFor="newPassword" hint="At least 8 characters.">
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </Field>
              <Button type="submit" loading={busy}>
                Update password
              </Button>
            </form>
          </Panel>
        </div>

        <div className="space-y-6">
          {/* Session */}
          <Panel tone="ink" tick className="p-6">
            <p className="label-mono text-[#b9ad9c]">Session</p>
            <h2 className="mt-3 font-display text-xl leading-tight tracking-[-0.015em] text-on-ink">
              Done for now?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#b9ad9c]">
              Sign out of this device. Your page stays live for visitors.
            </p>
            <button
              type="button"
              onClick={() => setLogoutOpen(true)}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-[9px] border border-[rgba(247,242,233,0.3)] bg-[rgba(247,242,233,0.14)] px-4 text-sm font-semibold text-[#f7f2e9] transition-colors hover:bg-[rgba(247,242,233,0.22)]"
            >
              <IconLogout />
              Log out
            </button>
          </Panel>

          {/* Data Export */}
          <Panel className="p-6">
            <SectionHeader
              eyebrow="03 — Privacy"
              title="Export personal data"
              description="Download a JSON copy of your profile, links, products, and account metadata."
            />
            <div className="mt-4">
              <Button type="button" variant="secondary" loading={exporting} onClick={() => void exportData()}>
                Download data export (.json)
              </Button>
            </div>
          </Panel>

          {/* Delete Account */}
          <Panel className="border-[#e8c4bf] p-6">
            <SectionHeader
              eyebrow="04 — Danger zone"
              title="Delete account"
              description="Permanently remove your account, public page, links, products, and analytics. This cannot be undone."
            />
            <form onSubmit={openDeleteConfirm} noValidate className="mt-4 space-y-3">
              {deleteError && <Alert tone="danger">{deleteError}</Alert>}
              <Field label="Current password" htmlFor="deletePassword" hint="Required for password accounts.">
                <Input
                  id="deletePassword"
                  type="password"
                  autoComplete="current-password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                />
              </Field>
              <Field label="Type DELETE to confirm" htmlFor="deleteConfirm">
                <Input
                  id="deleteConfirm"
                  value={deleteConfirm}
                  placeholder="DELETE"
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                />
              </Field>
              <Button
                type="submit"
                variant="danger"
                loading={deleting}
                disabled={deleteConfirm.trim() !== 'DELETE'}
              >
                Permanently delete account
              </Button>
            </form>
          </Panel>
        </div>
      </div>

      <Dialog
        open={logoutOpen}
        onClose={() => { if (!loggingOut) setLogoutOpen(false); }}
        title="Log out of Blackfram?"
        footer={
          <>
            <Button variant="ghost" disabled={loggingOut} onClick={() => setLogoutOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={loggingOut} onClick={() => void signOut()}>
              Log out
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-text">
          You will be signed out of this device. Your page stays live for visitors.
        </p>
      </Dialog>

      <Dialog
        open={deleteModalOpen}
        onClose={() => { if (!deleting) setDeleteModalOpen(false); }}
        title="Permanently delete your account?"
        footer={
          <>
            <Button variant="ghost" disabled={deleting} onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={() => void deleteAccount()}>
              Delete permanently
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-text">
          This permanently removes your account, public page, links, products, enquiries, and analytics. This action cannot be undone.
        </p>
      </Dialog>
    </div>
  );
}
