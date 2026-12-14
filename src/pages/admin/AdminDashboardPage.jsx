import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bot,
  CheckCircle2,
  Database,
  FileEdit,
  FileText,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  Users,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BRAND_CONFIG } from '../../config/siteConfig';
import { OFFICIAL_CONTACT, buildMailtoHref } from '../../config/contactConfig';
import {
  fetchAdminProjects,
  fetchWebsites,
  fetchPosters,
  fetchProjectOrders,
  seedInitialCatalogToSupabase,
} from '../../services/dataService';
import {
  fetchAiUsageAdmin,
  fetchAllUserFilesAdmin,
  fetchAllUsersAdmin,
  fetchSiteContent,
} from '../../services/aiPlatformService';
import AdminProjectsTab from '../../components/admin/AdminProjectsTab';
import AdminWebsitesTab from '../../components/admin/AdminWebsitesTab';
import AdminPostersTab from '../../components/admin/AdminPostersTab';
import AdminOrdersTab from '../../components/admin/AdminOrdersTab';
import {
  AdminAiUsageTab,
  AdminAnalyticsTab,
  AdminDocumentsTab,
  AdminSiteContentTab,
  AdminUsersTab,
} from '../../components/admin/AdminPlatformTabs';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Project Orders', icon: Inbox },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'ai-usage', label: 'AI Usage', icon: Bot },
  { id: 'documents', label: 'Uploaded Docs', icon: FileText },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'websites', label: 'Websites', icon: Globe },
  { id: 'posters', label: 'Posters', icon: ImageIcon },
  { id: 'content', label: 'Site Content', icon: FileEdit },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const [projects, setProjects] = useState([]);
  const [websites, setWebsites] = useState([]);
  const [posters, setPosters] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [usageLogs, setUsageLogs] = useState([]);
  const [userFiles, setUserFiles] = useState([]);
  const [siteContent, setSiteContent] = useState([]);

  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, wRes, poRes, ordData, uData, logData, fileData, contentData] =
        await Promise.all([
          fetchAdminProjects(),
          fetchWebsites(),
          fetchPosters(),
          fetchProjectOrders(),
          fetchAllUsersAdmin().catch(() => []),
          fetchAiUsageAdmin().catch(() => []),
          fetchAllUserFilesAdmin().catch(() => []),
          fetchSiteContent(),
        ]);
      setProjects(pRes.source === 'supabase' ? pRes.data : []);
      setWebsites(wRes.source === 'supabase' ? wRes.data : []);
      setPosters(poRes.source === 'supabase' ? poRes.data : []);
      setOrders(ordData);
      setUsers(uData);
      setUsageLogs(logData);
      setUserFiles(fileData);
      setSiteContent(contentData);
    } catch (err) {
      notify('error', err.message);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialCatalogToSupabase();
      notify('success', 'Imported starter projects and websites into Supabase.');
      await loadAll();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setSeeding(false);
    }
  };

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.order_status !== 'Completed').length;
    const completedOrders = orders.filter((o) => o.order_status === 'Completed').length;
    return [
      { label: 'Total Project Orders', value: orders.length },
      { label: 'Active Orders', value: activeOrders },
      { label: 'Completed Orders', value: completedOrders },
      { label: 'Total Projects', value: projects.length },
      { label: 'Total Websites', value: websites.length },
      { label: 'Total Posters', value: posters.length },
      { label: 'Registered Users', value: users.length },
      { label: 'AI API Calls', value: usageLogs.length },
    ];
  }, [projects, websites, posters, orders, users, usageLogs]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div className="flex items-center gap-4">
          <div className="technest-logo-frame shrink-0 overflow-hidden rounded-xl border border-cyan-500/30 p-1 shadow-[0_0_20px_rgba(0,119,255,0.28)]">
            <img
              src={BRAND_CONFIG.logoPath}
              alt="TECHNEST — INNOVATE NOW Official Logo"
              className="block h-12 w-auto object-contain sm:h-14"
            />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-400">
              TECHNEST Control Center
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Signed in as <span className="font-mono text-cyan-300">{user?.email}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="neon-outline-button py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 font-heading text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`mt-5 flex items-center gap-2.5 rounded-2xl border p-4 text-sm ${
            toast.type === 'error'
              ? 'border-rose-500/45 bg-rose-500/10 text-rose-200'
              : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          ) : (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 font-heading text-xs font-semibold uppercase tracking-wider transition ${
              activeTab === id
                ? 'bg-gradient-to-r from-[#0077ff] to-[#00e5ff] text-slate-950 shadow-neon'
                : 'border border-cyan-500/25 bg-[#060d1e] text-slate-300 hover:border-cyan-400/50 hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((item) => (
                <div key={item.label} className="glass-panel rounded-2xl p-6">
                  <p className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                    {item.label}
                  </p>
                  <p className="mt-3 font-display text-4xl font-bold text-white">
                    {loading ? '—' : item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="glass-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <Database className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                <div>
                  <h2 className="font-heading text-base font-bold text-white">
                    Seed Starter Catalog into Supabase
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Import the starter TECHNEST projects and website entries into Supabase in one
                    click.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="neon-outline-button shrink-0 text-xs"
              >
                <span>{seeding ? 'Importing...' : 'Import Starter Catalog'}</span>
              </button>
            </div>

            <div className="glass-panel rounded-2xl p-6">
              <h2 className="font-heading text-base font-bold text-white">
                Official Contact & Order Notification Settings
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Centralized brand contact channels configured in{' '}
                <code className="text-cyan-300">src/config/contactConfig.js</code> and{' '}
                <code className="text-cyan-300">send-order-notification</code>.
              </p>
              <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-cyan-500/20 bg-[#040914] p-4">
                  <span className="font-mono uppercase tracking-wider text-cyan-400">
                    Primary Order Notification Email
                  </span>
                  <div className="mt-2">
                    <a
                      href={buildMailtoHref(OFFICIAL_CONTACT.primaryEmail)}
                      className="font-mono text-sm font-semibold text-white hover:text-cyan-300"
                    >
                      {OFFICIAL_CONTACT.primaryEmail}
                    </a>
                  </div>
                </div>
                <div className="rounded-xl border border-cyan-500/20 bg-[#040914] p-4">
                  <span className="font-mono uppercase tracking-wider text-cyan-400">
                    WhatsApp Business Numbers
                  </span>
                  <p className="mt-2 font-mono text-slate-200">
                    {OFFICIAL_CONTACT.whatsappNumbers.map((w) => w.display).join(' • ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <AdminOrdersTab orders={orders} onRefresh={loadAll} onNotify={notify} />
        )}

        {activeTab === 'users' && (
          <AdminUsersTab users={users} onRefresh={loadAll} onNotify={notify} />
        )}

        {activeTab === 'ai-usage' && <AdminAiUsageTab usageLogs={usageLogs} />}

        {activeTab === 'documents' && (
          <AdminDocumentsTab userFiles={userFiles} orders={orders} />
        )}

        {activeTab === 'projects' && (
          <AdminProjectsTab projects={projects} onRefresh={loadAll} onNotify={notify} />
        )}

        {activeTab === 'websites' && (
          <AdminWebsitesTab websites={websites} onRefresh={loadAll} onNotify={notify} />
        )}

        {activeTab === 'posters' && (
          <AdminPostersTab posters={posters} onRefresh={loadAll} onNotify={notify} />
        )}

        {activeTab === 'content' && (
          <AdminSiteContentTab siteContent={siteContent} onRefresh={loadAll} onNotify={notify} />
        )}

        {activeTab === 'analytics' && (
          <AdminAnalyticsTab
            projects={projects}
            orders={orders}
            usageLogs={usageLogs}
            users={users}
          />
        )}
      </div>
    </div>
  );
}
