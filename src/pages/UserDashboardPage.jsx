import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ExternalLink,
  FolderOpen,
  History,
  LogOut,
  MessageSquare,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  clearChatHistory,
  deleteUserFile,
  fetchChatHistory,
  fetchDownloadHistory,
  fetchUserFiles,
  uploadUserFile,
} from '../services/aiPlatformService';
import { formatDateTime } from '../utils/filtering';

const PROFILE_LEVEL_OPTIONS = [
  'Student',
  'Creator / Freelancer',
  'Startup / Business',
  'Developer / Engineer',
  'Other',
];

const USER_TABS = [
  { id: 'chats', label: 'AI Chat History', icon: MessageSquare },
  { id: 'files', label: 'Uploaded Files', icon: FolderOpen },
  { id: 'downloads', label: 'Download History', icon: History },
  { id: 'profile', label: 'Profile & Settings', icon: User },
];

export default function UserDashboardPage() {
  const { user, userProfile, updateUserProfile, resendConfirmationEmail, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const [resendingVerify, setResendingVerify] = useState(false);
  const [verificationJustSent, setVerificationJustSent] = useState(
    Boolean(location.state?.emailVerificationSent)
  );
  const [verificationWarning, setVerificationWarning] = useState(
    location.state?.verificationWarning || ''
  );
  const resendLockRef = useRef(false);

  const [activeTab, setActiveTab] = useState('chats');
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState([]);
  const [files, setFiles] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(
    location.state?.adminAccessDenied
      ? 'Administrator access is restricted to the authorized TECHNEST admin account.'
      : ''
  );

  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone: '',
    academic_level: PROFILE_LEVEL_OPTIONS[0],
    theme_preference: theme,
  });

  useEffect(() => {
    if (userProfile) {
      setProfileForm({
        full_name: userProfile.full_name || '',
        phone: userProfile.phone || '',
        academic_level: userProfile.academic_level || PROFILE_LEVEL_OPTIONS[0],
        theme_preference: userProfile.theme_preference || theme,
      });
    }
  }, [userProfile, theme]);

  const loadUserWorkspace = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [c, f, d] = await Promise.all([
        fetchChatHistory(user.id),
        fetchUserFiles(user.id),
        fetchDownloadHistory(user.id),
      ]);
      setChats(c);
      setFiles(f);
      setDownloads(d);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadUserWorkspace();
  }, [loadUserWorkspace]);

  const handleUploadNewFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    if (file.size > 10 * 1024 * 1024) {
      setNotice(`File "${file.name}" exceeds the 10 MB limit.`);
      return;
    }
    setUploading(true);
    setNotice('');
    try {
      await uploadUserFile({ userId: user.id, file, sourceContext: 'dashboard' });
      setNotice(`Uploaded "${file.name}".`);
      await loadUserWorkspace();
    } catch (err) {
      setNotice(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setNotice('');
    try {
      await updateUserProfile(profileForm);
      setTheme(profileForm.theme_preference);
      setNotice('Profile & theme settings saved.');
    } catch (err) {
      setNotice(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
            Personal Account
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            User Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Signed in as <span className="font-mono text-cyan-300">{user?.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={loadUserWorkspace}
            disabled={loading}
            className="neon-outline-button py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 font-heading text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="mt-4 rounded-2xl border border-cyan-400/40 bg-cyan-500/10 p-3.5 text-xs text-cyan-100">
          {notice}
        </div>
      )}

      {user && !user.emailVerified && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-100">
          <div className="space-y-1">
            <p>
              {verificationJustSent
                ? `Verification email sent to ${user.email}. Please check your inbox and spam folder.`
                : `Your email address ${user.email} is not verified yet. Check your inbox or resend the verification email.`}
            </p>
            {verificationWarning && (
              <p className="text-amber-200">{verificationWarning}</p>
            )}
          </div>
          <button
            type="button"
            disabled={resendingVerify || verificationJustSent}
            onClick={async () => {
              if (resendLockRef.current || resendingVerify || verificationJustSent) return;
              resendLockRef.current = true;
              setResendingVerify(true);
              setNotice('');
              setVerificationWarning('');
              try {
                await resendConfirmationEmail(user.email, '/login');
                setVerificationJustSent(true);
                setNotice(`Verification link sent to ${user.email}.`);
              } catch (err) {
                setVerificationWarning(err.message || 'Unable to send verification email.');
              } finally {
                resendLockRef.current = false;
                setResendingVerify(false);
              }
            }}
            className="rounded-lg border border-amber-300/40 bg-amber-500/20 px-3 py-1.5 font-semibold text-amber-100 transition hover:bg-amber-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resendingVerify
              ? 'Sending...'
              : verificationJustSent
                ? 'Verification Email Sent'
                : 'Resend Verification Email'}
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {USER_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 font-heading text-xs font-semibold transition ${
              activeTab === id
                ? 'bg-gradient-to-r from-[#0077ff] to-[#00e5ff] text-slate-950 shadow-neon'
                : 'border border-cyan-500/25 bg-[#060d1e] text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-7">
        {activeTab === 'chats' && (
          <div className="glass-panel rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">AI Voice Chat History</h2>
              {chats.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await clearChatHistory(user.id);
                    await loadUserWorkspace();
                  }}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300"
                >
                  Clear History
                </button>
              )}
            </div>
            {chats.length === 0 ? (
              <p className="text-sm text-slate-400">No AI voice assistant messages saved yet.</p>
            ) : (
              <div className="space-y-3">
                {chats.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-slate-800 bg-[#040914] p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="font-mono uppercase text-cyan-300">
                        {msg.role} • {msg.language}
                      </span>
                      <span>{formatDateTime(msg.created_at)}</span>
                    </div>
                    <p className="mt-1.5 whitespace-pre-wrap text-slate-200">{msg.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="glass-panel rounded-2xl p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-white">Uploaded Files</h2>
              <label className="neon-button cursor-pointer py-2 text-xs">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload File'}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt,image/*"
                  onChange={handleUploadNewFile}
                  className="hidden"
                />
              </label>
            </div>
            {files.length === 0 ? (
              <p className="text-sm text-slate-400">No files uploaded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {files.map((f) => (
                  <div
                    key={f.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#040914] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{f.file_name}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {Math.max(1, Math.round(f.file_size / 1024))} KB • {f.source_context} •{' '}
                        {formatDateTime(f.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={f.public_url}
                        target="_blank"
                        rel="noreferrer"
                        className="neon-outline-button py-1.5 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open</span>
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteUserFile(f.id);
                          await loadUserWorkspace();
                        }}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'downloads' && (
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="mb-4 font-display text-lg font-bold text-white">Download History</h2>
            {downloads.length === 0 ? (
              <p className="text-sm text-slate-400">No downloads recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {downloads.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#040914] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{d.item_title}</p>
                      <p className="text-slate-400">{d.source_section}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-200">
                        {d.export_format}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {formatDateTime(d.created_at)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="glass-panel max-w-xl space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-white">
              Profile & Account Settings
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Full Name</label>
              <input
                type="text"
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                className="input-futuristic"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Phone / WhatsApp</label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="input-futuristic"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Account Role / Profile Type</label>
              <select
                value={profileForm.academic_level}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, academic_level: e.target.value })
                }
                className="input-futuristic"
              >
                {PROFILE_LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl} className="bg-[#050a16]">
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Theme Preference</label>
              <select
                value={profileForm.theme_preference}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, theme_preference: e.target.value })
                }
                className="input-futuristic"
              >
                <option value="dark">Futuristic Dark (Default)</option>
                <option value="light">Clean Light Mode</option>
              </select>
            </div>
            <button type="submit" className="neon-button text-xs">
              <Save className="h-4 w-4" />
              <span>Save Profile Settings</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
