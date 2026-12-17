import { useState } from 'react';
import {
  Trash2,
  Save,
  Loader2,
  Inbox,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import {
  deleteProjectOrder,
  retryInitialOrderEmails,
  sendOrderStatusUpdateEmail,
  updateProjectOrder,
  updateProjectOrderEmailMeta,
} from '../../services/dataService';
import { ORDER_STATUSES } from '../../config/orderOptions';
import { buildMailtoHref } from '../../config/contactConfig';
import StatusBadge from '../StatusBadge';
import { formatDateTime } from '../../utils/filtering';

const EMAIL_STATUS_BADGE = {
  sent: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  pending: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  failed: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
  not_configured: 'border-slate-600/50 bg-slate-800/60 text-slate-300',
};

export default function AdminOrdersTab({ orders, onRefresh, onNotify }) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [emailingId, setEmailingId] = useState('');
  const [expandedIds, setExpandedIds] = useState({});

  const filtered = orders.filter(
    (item) => filterStatus === 'All' || item.order_status === filterStatus
  );

  const getDraft = (item) =>
    drafts[item.id] || {
      order_status: item.order_status,
      quotation_notes: item.quotation_notes || '',
      internal_notes: item.internal_notes || '',
    };

  const updateDraft = (id, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        ...patch,
      },
    }));
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSave = async (item, sendEmailAfterSave = false) => {
    const draft = getDraft(item);
    setSavingId(item.id);
    try {
      await updateProjectOrder(item.id, {
        order_status: draft.order_status,
        quotation_notes: draft.quotation_notes,
        internal_notes: draft.internal_notes,
      });

      if (sendEmailAfterSave) {
        const res = await sendOrderStatusUpdateEmail(item.order_code, {
          ...item,
          order_status: draft.order_status,
          quotation_notes: draft.quotation_notes,
        });
        await updateProjectOrderEmailMeta(item.id, {
          customerEmailStatus: res.customerEmailStatus,
          emailReason: res.reason,
        });
        if (res.customerEmailStatus === 'sent') {
          onNotify(
            'success',
            `Order ${item.order_code} updated to "${draft.order_status}" and status email sent to ${item.customer_email}.`
          );
        } else {
          onNotify(
            'error',
            `Order updated in database, but status email reported: ${res.customerEmailStatus}${res.reason ? ` (${res.reason})` : ''}`
          );
        }
      } else {
        onNotify('success', `Saved changes for order ${item.order_code}.`);
      }
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSavingId('');
    }
  };

  const handleRetryInitialEmail = async (item) => {
    setEmailingId(item.id);
    try {
      const res = await retryInitialOrderEmails(item.order_code, item);
      await updateProjectOrderEmailMeta(item.id, {
        adminEmailStatus: res.adminEmailStatus,
        customerEmailStatus: res.customerEmailStatus,
        emailReason: res.reason,
      });
      if (res.adminEmailStatus === 'sent') {
        onNotify('success', `Admin notification email sent for ${item.order_code}.`);
      } else {
        onNotify(
          'error',
          `Email status — Admin: ${res.adminEmailStatus}${res.reason ? ` (${res.reason})` : ''}`
        );
      }
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setEmailingId('');
    }
  };

  const handleDelete = async (item) => {
    if (
      !window.confirm(
        `Delete ${item.order_code ? `project order ${item.order_code}` : 'contact message'} from ${item.customer_name}? This cannot be undone.`
      )
    ) {
      return;
    }
    try {
      await deleteProjectOrder(item.id);
      onNotify('success', `Deleted ${item.order_code || 'contact message'}.`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Project Orders</h2>
          <p className="text-xs text-slate-400">
            Manage customer project orders, update statuses, attach quotations, and send status
            update emails.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${
                filterStatus === st
                  ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400'
                  : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel flex flex-col items-center rounded-2xl p-10 text-center">
          <Inbox className="h-9 w-9 text-cyan-400/70" />
          <p className="mt-3 font-heading text-base font-semibold text-white">
            No Project Orders in This View
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Orders placed through the Project Order Form will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const draft = getDraft(item);
            const isExpanded = expandedIds[item.id] ?? true;
            const uploadedFiles = Array.isArray(item.uploaded_files) ? item.uploaded_files : [];
            const features = Array.isArray(item.required_features) ? item.required_features : [];

            return (
              <div key={item.id} className="glass-panel rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-300">
                        {item.order_code || 'Contact Message'}
                      </span>
                      <StatusBadge status={item.order_status} />
                      <span className="font-mono text-xs text-slate-400">
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-lg font-bold text-white">
                      {item.project_title}{' '}
                      <span className="text-sm font-normal text-cyan-300">
                        — {item.selected_project}
                      </span>
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Customer: <strong>{item.customer_name}</strong> • WhatsApp:{' '}
                      <span className="text-cyan-300">{item.whatsapp_number}</span> • Email:{' '}
                      <span className="text-cyan-300">{item.customer_email}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildMailtoHref(
                        item.customer_email,
                        item.order_code
                          ? `TECHNEST – Regarding Your Order (${item.order_code})`
                          : 'TECHNEST – Regarding Your Contact Message'
                      )}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-slate-950 px-3 py-1.5 font-mono text-[11px] text-cyan-200 hover:border-cyan-400"
                    >
                      <Mail className="h-3 w-3" />
                      <span>Email Customer</span>
                    </a>
                    <a
                      href={`https://wa.me/${String(item.whatsapp_number || '').replace(/[^\d]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-[11px] text-emerald-200 hover:border-emerald-400"
                    >
                      <MessageCircle className="h-3 w-3" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/20"
                    >
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      <span>{isExpanded ? 'Collapse' : 'Details'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 grid gap-4 rounded-2xl border border-slate-800/90 bg-[#040914]/80 p-4 text-xs sm:grid-cols-2">
                    {/* Email Status Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/20 bg-slate-950/70 px-3.5 py-2.5 sm:col-span-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Mail className="h-4 w-4 text-cyan-400" />
                        <span className="font-mono text-[11px] text-slate-300">Admin Email:</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${
                            EMAIL_STATUS_BADGE[item.admin_email_status || 'pending']
                          }`}
                        >
                          {item.admin_email_status || 'pending'}
                        </span>
                        <span className="font-mono text-[11px] text-slate-300">Customer Confirmation:</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${
                            EMAIL_STATUS_BADGE[item.customer_email_status || 'pending']
                          }`}
                        >
                          {item.customer_email_status || 'pending'}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={emailingId === item.id}
                        onClick={() => handleRetryInitialEmail(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                      >
                        {emailingId === item.id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Send className="h-3 w-3" />
                        )}
                        <span>Resend Order Emails</span>
                      </button>
                      {item.email_error && (
                        <p className="w-full font-mono text-[11px] text-amber-300">
                          Note: {item.email_error}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <span className="font-mono uppercase tracking-wider text-cyan-400">
                        Project Description
                      </span>
                      <p className="mt-1 whitespace-pre-wrap text-slate-200">
                        {item.project_description}
                      </p>
                    </div>

                    <div>
                      <span className="font-mono uppercase tracking-wider text-cyan-400">
                        Required Features & Tech
                      </span>
                      <p className="mt-1 text-slate-200">
                        {features.join(', ') || 'None selected'}
                      </p>
                      {item.preferred_tech && (
                        <p className="mt-1 text-slate-300">
                          <strong>Preferred Tech:</strong> {item.preferred_tech}
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="font-mono uppercase tracking-wider text-cyan-400">
                        Budget & Timeline
                      </span>
                      <p className="mt-1 text-slate-200">
                        <strong>Budget:</strong> {item.expected_budget || '—'}
                      </p>
                      <p className="mt-1 text-slate-300">
                        <strong>Completion Date:</strong>{' '}
                        {item.preferred_completion_date || 'Flexible'}
                      </p>
                    </div>

                    {item.reference_link && (
                      <div className="sm:col-span-2">
                        <span className="font-mono uppercase tracking-wider text-cyan-400">
                          Reference Website / Project Link
                        </span>
                        <p className="mt-1">
                          <a
                            href={item.reference_link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-cyan-300 underline hover:text-white"
                          >
                            <span>{item.reference_link}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </p>
                      </div>
                    )}

                    {uploadedFiles.length > 0 && (
                      <div className="sm:col-span-2">
                        <span className="font-mono uppercase tracking-wider text-cyan-400">
                          Uploaded Files ({uploadedFiles.length})
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {uploadedFiles.map((f, idx) => (
                            <a
                              key={`${f.url}-${idx}`}
                              href={f.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-200 hover:text-white"
                            >
                              <span>{f.name}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.additional_requirements && (
                      <div className="sm:col-span-2">
                        <span className="font-mono uppercase tracking-wider text-cyan-400">
                          Additional Requirements
                        </span>
                        <p className="mt-1 whitespace-pre-wrap text-slate-300">
                          {item.additional_requirements}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Status, Quotation Notes & Status Email Controls */}
                <div className="mt-5 grid gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-12">
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Order Status
                    </label>
                    <select
                      value={draft.order_status}
                      onChange={(e) =>
                        updateDraft(item.id, {
                          ...draft,
                          order_status: e.target.value,
                        })
                      }
                      className="input-futuristic py-2 text-xs"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-[#050a16]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Quotation & Client-Visible Notes
                    </label>
                    <input
                      type="text"
                      value={draft.quotation_notes}
                      onChange={(e) =>
                        updateDraft(item.id, {
                          ...draft,
                          quotation_notes: e.target.value,
                        })
                      }
                      placeholder="Quotation amount, milestone schedule, next step..."
                      className="input-futuristic py-2 text-xs"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Internal Admin Notes
                    </label>
                    <input
                      type="text"
                      value={draft.internal_notes}
                      onChange={(e) =>
                        updateDraft(item.id, {
                          ...draft,
                          internal_notes: e.target.value,
                        })
                      }
                      placeholder="Private internal notes..."
                      className="input-futuristic py-2 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap justify-end gap-2 sm:col-span-12">
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleSave(item, false)}
                      className="neon-outline-button py-2 text-xs"
                    >
                      {savingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>Save Changes</span>
                    </button>
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleSave(item, true)}
                      className="neon-button py-2 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Save &amp; Email Status Update</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
