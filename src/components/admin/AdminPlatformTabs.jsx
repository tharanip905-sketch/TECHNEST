import { useState } from 'react';
import { Download, ExternalLink, Save, ShieldAlert, UserCheck, UserX } from 'lucide-react';
import {
  toggleUserActiveAdmin,
  updateSiteContent,
} from '../../services/aiPlatformService';
import { formatDateTime } from '../../utils/filtering';

export function AdminUsersTab({ users, onRefresh, onNotify }) {
  const [busyId, setBusyId] = useState('');

  const handleToggle = async (u) => {
    setBusyId(u.user_id);
    try {
      await toggleUserActiveAdmin(u.user_id, !u.is_active);
      onNotify('success', `Updated account status for ${u.email}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold text-white">Registered Users</h2>
      {users.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          No registered user profiles yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {users.map((u) => (
            <div key={u.user_id} className="glass-panel flex items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <p className="font-heading text-base font-bold text-white">
                  {u.full_name || 'Unnamed User'}
                </p>
                <p className="font-mono text-xs text-cyan-300">{u.email}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {u.academic_level} • Joined {formatDateTime(u.created_at)}
                </p>
              </div>
              <button
                type="button"
                disabled={busyId === u.user_id}
                onClick={() => handleToggle(u)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  u.is_active
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-rose-500/15 hover:text-rose-200'
                    : 'border-rose-400/40 bg-rose-500/15 text-rose-200 hover:bg-emerald-500/15 hover:text-emerald-200'
                }`}
              >
                {u.is_active ? <UserCheck className="h-3.5 w-3.5" /> : <UserX className="h-3.5 w-3.5" />}
                <span>{u.is_active ? 'Active' : 'Suspended'}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminAiUsageTab({ usageLogs }) {
  const totalTokens = usageLogs.reduce(
    (sum, r) => sum + Number(r.prompt_tokens || 0) + Number(r.completion_tokens || 0),
    0
  );
  const totalCost = usageLogs.reduce((sum, r) => sum + Number(r.estimated_cost_usd || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-xs uppercase text-cyan-400">AI Requests Logged</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">{usageLogs.length}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-xs uppercase text-cyan-400">Total Tokens Processed</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {totalTokens.toLocaleString()}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-xs uppercase text-cyan-400">Estimated API Cost (USD)</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-300">
            ${totalCost.toFixed(4)}
          </p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <h3 className="mb-3 font-display text-lg font-bold text-white">Recent AI API Logs</h3>
        {usageLogs.length === 0 ? (
          <p className="text-xs text-slate-400">No AI API calls logged yet.</p>
        ) : (
          <div className="space-y-2">
            {usageLogs.slice(0, 25).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#040914] px-3.5 py-2.5 font-mono text-[11px]"
              >
                <span className="text-cyan-300">
                  {log.endpoint} {log.tool_id ? `(${log.tool_id})` : ''}
                </span>
                <span className="text-slate-300">{log.model}</span>
                <span className="text-slate-400">
                  {Number(log.prompt_tokens) + Number(log.completion_tokens)} tok • $
                  {Number(log.estimated_cost_usd || 0).toFixed(5)}
                </span>
                <span className="text-slate-500">{formatDateTime(log.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminDocumentsTab({ userFiles, orders = [] }) {
  const orderAttachments = orders.flatMap((o) => {
    const files = Array.isArray(o.uploaded_files) ? o.uploaded_files : [];
    return files.map((f) => ({
      ...f,
      order_code: o.order_code,
      customer_name: o.customer_name,
    }));
  });

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6">
        <h2 className="mb-3 font-display text-lg font-bold text-white">
          Project Order Attachments ({orderAttachments.length})
        </h2>
        {orderAttachments.length === 0 ? (
          <p className="text-xs text-slate-400">No project order files uploaded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {orderAttachments.map((f, idx) => (
              <div
                key={`${f.url}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#040914] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">{f.name}</p>
                  <p className="text-slate-400">
                    Order {f.order_code} • {f.customer_name}
                  </p>
                </div>
                <a
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="neon-outline-button py-1.5 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>View File</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <h2 className="mb-3 font-display text-lg font-bold text-white">
          User Uploaded Study & Tool Files ({userFiles.length})
        </h2>
        {userFiles.length === 0 ? (
          <p className="text-xs text-slate-400">No user files uploaded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {userFiles.map((f) => (
              <div
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#040914] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">{f.file_name}</p>
                  <p className="font-mono text-[11px] text-slate-400">
                    {Math.max(1, Math.round(f.file_size / 1024))} KB • {f.source_context} •{' '}
                    {formatDateTime(f.created_at)}
                  </p>
                </div>
                <a
                  href={f.public_url}
                  target="_blank"
                  rel="noreferrer"
                  className="neon-outline-button py-1.5 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminSiteContentTab({ siteContent, onRefresh, onNotify }) {
  const [drafts, setDrafts] = useState({});
  const [savingKey, setSavingKey] = useState('');

  const handleSave = async (item) => {
    const draft = drafts[item.key] || item;
    setSavingKey(item.key);
    try {
      await updateSiteContent(item.key, { title: draft.title, body: draft.body });
      onNotify('success', `Saved website content "${item.key}".`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSavingKey('');
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-display text-xl font-bold text-white">Manage Website Content</h2>
      {siteContent.length === 0 ? (
        <div className="glass-panel flex items-center gap-2 rounded-2xl p-6 text-xs text-slate-400">
          <ShieldAlert className="h-4 w-4 text-amber-300" />
          <span>Click &quot;Import Starter Catalog&quot; on Overview to initialize editable `site_content` blocks in Cloud Firestore.</span>
        </div>
      ) : (
        siteContent.map((item) => {
          const draft = drafts[item.key] || item;
          return (
            <div key={item.key} className="glass-panel space-y-3 rounded-2xl p-5">
              <p className="font-mono text-xs text-cyan-400">{item.key}</p>
              <input
                type="text"
                value={draft.title}
                onChange={(e) =>
                  setDrafts({ ...drafts, [item.key]: { ...draft, title: e.target.value } })
                }
                className="input-futuristic"
              />
              <textarea
                rows={3}
                value={draft.body}
                onChange={(e) =>
                  setDrafts({ ...draft, [item.key]: { ...draft, body: e.target.value } })
                }
                className="input-futuristic"
              />
              <button
                type="button"
                disabled={savingKey === item.key}
                onClick={() => handleSave(item)}
                className="neon-button py-2 text-xs"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Content</span>
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}

export function AdminAnalyticsTab({ projects, orders = [], usageLogs, users }) {
  const downloadReportJson = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      totals: {
        projects: projects.length,
        projectOrders: orders.length,
        registeredUsers: users.length,
        aiRequests: usageLogs.length,
      },
      ordersByStatus: {
        orderReceived: orders.filter((o) => o.order_status === 'Order Received').length,
        inProgress: orders.filter((o) => o.order_status === 'In Progress').length,
        completed: orders.filter((o) => o.order_status === 'Completed').length,
      },
      projectOrders: orders,
      aiUsageLogs: usageLogs,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `technest-analytics-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-white">Analytics & Reports</h2>
        <button type="button" onClick={downloadReportJson} className="neon-button py-2 text-xs">
          <Download className="h-4 w-4" />
          <span>Export Analytics Report (JSON)</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-xs text-cyan-400">Total Project Orders</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">{orders.length}</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-xs text-cyan-400">Active / In Progress</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">
            {orders.filter((o) => o.order_status !== 'Completed').length}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-xs text-cyan-400">Completed Orders</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-300">
            {orders.filter((o) => o.order_status === 'Completed').length}
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="font-mono text-xs text-cyan-400">Registered Users</p>
          <p className="mt-2 font-display text-3xl font-bold text-white">{users.length}</p>
        </div>
      </div>
    </div>
  );
}
