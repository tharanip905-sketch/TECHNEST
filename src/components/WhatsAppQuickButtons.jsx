import { MessageCircle, ArrowUpRight } from 'lucide-react';
import { OFFICIAL_CONTACT, buildWhatsAppHref } from '../config/contactConfig';

export default function WhatsAppQuickButtons({
  projectName = '',
  serviceName = '',
  compact = false,
  className = '',
}) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {OFFICIAL_CONTACT.whatsappNumbers.map((item) => (
        <a
          key={item.id}
          href={buildWhatsAppHref(item.digits, { projectName, serviceName })}
          target="_blank"
          rel="noreferrer"
          title={`WhatsApp TECHNEST on ${item.display}`}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 font-heading font-semibold text-emerald-200 transition-all duration-300 hover:border-emerald-300 hover:bg-emerald-500/20 hover:text-white hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] ${
            compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2.5 text-xs'
          }`}
        >
          <MessageCircle className={compact ? 'h-3.5 w-3.5 text-emerald-300' : 'h-4 w-4 text-emerald-300'} />
          <span>{compact ? item.display : `WhatsApp ${item.display}`}</span>
          <ArrowUpRight className="h-3 w-3 opacity-75" />
        </a>
      ))}
    </div>
  );
}
