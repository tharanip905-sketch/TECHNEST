const STATUS_STYLES = {
  Pending: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  Completed: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  Cancelled: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  Prototype: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300',
  'Demo Project': 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  'Order Received': 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  'Under Review': 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  'Discussion Required': 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  'Quotation Sent': 'border-purple-400/40 bg-purple-500/15 text-purple-200',
  'Payment Pending': 'border-orange-400/40 bg-orange-500/15 text-orange-200',
  'Project Confirmed': 'border-blue-400/40 bg-blue-500/15 text-blue-200',
  'In Progress': 'border-indigo-400/40 bg-indigo-500/15 text-indigo-200',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'border-slate-600/50 bg-slate-800/60 text-slate-300';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      <span>{status}</span>
    </span>
  );
}
