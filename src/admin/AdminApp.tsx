import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  Images,
  Users,
  Newspaper,
  FolderKanban,
  MessageSquare,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  adminLogin,
  adminLogout,
  adminRequest,
  getAdminUser,
  type AdminUser,
} from './api';
import {
  adminResources,
  findAdminResource,
  type AdminField,
  type AdminResource,
} from './config';
import './admin.css';

type AdminRecord = Record<string, unknown>;

interface PageResult {
  count: number;
  next: string | null;
  previous: string | null;
  results: AdminRecord[];
}

interface DashboardData {
  counts: Record<string, number>;
  recent_events: Array<{
    id: number;
    title: string;
    event_date: string;
    active: boolean;
  }>;
  recent_messages: Array<{
    id: number;
    name: string;
    email: string;
    subject: string;
    created_at: string;
  }>;
}

const statItems = [
  { key: 'events', label: 'Events & programs', color: 'blue', caption: 'Total records' },
  { key: 'gallery_items', label: 'Gallery photos', color: 'green', caption: 'Media library' },
  { key: 'team_members', label: 'Team members', color: 'yellow', caption: 'Executives & advisors' },
  { key: 'published_news', label: 'Published news', color: 'red', caption: 'Live articles' },
  { key: 'projects', label: 'Student projects', color: 'purple', caption: 'Project records' },
  { key: 'messages', label: 'Contact messages', color: 'teal', caption: 'Inbox submissions' },
];

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function formatDate(value: unknown): string {
  if (typeof value !== 'string' || !value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-NP', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function formatCell(value: unknown, column: string): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Active' : 'Inactive';
  if (column.endsWith('_at') || column === 'event_date') return formatDate(value);
  if (column === 'event' || column === 'project') return `#${String(value)}`;
  return String(value);
}

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function dateTimeForInput(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function dateForInput(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  return value.slice(0, 10);
}

function initialFieldValue(field: AdminField, record?: AdminRecord): string | boolean {
  const value = record?.[field.name];
  if (field.type === 'checkbox') return Boolean(value ?? (field.name === 'active'));
  if (field.type === 'datetime-local') return dateTimeForInput(value);
  if (field.type === 'date') return dateForInput(value);
  if (value === null || value === undefined) {
    if (field.name === 'active') return true;
    if (field.name === 'participants_count' || field.name === 'display_order') return '0';
    if (field.name === 'published_at') return dateTimeForInput(new Date().toISOString());
    return '';
  }
  return String(value);
}

function AdminLoginPage({
  onAuthenticated,
}: {
  onAuthenticated: (user: AdminUser) => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await adminLogin(username, password);
      onAuthenticated(user);
    } catch (loginError) {
      setError(errorMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="steam-admin steam-admin-login min-h-screen">
      <div className="steam-login-frame">
        <div className="steam-login-brand">
          <div className="steam-brand-mark"><GraduationCap size={24} /></div>
          <div>
            <strong>Durgalaxmi STEAM Club</strong>
            <span>Administration</span>
          </div>
        </div>

        <section className="steam-login-card">
          <div className="steam-login-icon"><ShieldCheck size={25} /></div>
          <p className="steam-eyebrow">SECURE WORKSPACE</p>
          <h1>Welcome back</h1>
          <p className="steam-login-subtitle">Sign in with your Django staff administrator account.</p>

          <form onSubmit={handleSubmit} className="steam-login-form">
            <label>
              <span>Username</span>
              <input
                autoComplete="username"
                autoFocus
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your administrator username"
              />
            </label>
            <label>
              <span>Password</span>
              <div className="steam-password-field">
                <input
                  autoComplete="current-password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>
            {error && <div className="steam-alert steam-alert-error" role="alert">{error}</div>}
            <button className="steam-primary-button w-full" disabled={submitting} type="submit">
              {submitting ? <RefreshCw className="animate-spin" size={17} /> : <ShieldCheck size={17} />}
              {submitting ? 'Signing in…' : 'Sign in to dashboard'}
            </button>
          </form>
          <div className="steam-login-footnote">
            <ShieldCheck size={14} />
            Only active Django staff accounts can access this workspace.
          </div>
        </section>

        <p className="steam-login-copyright">© {new Date().getFullYear()} Durgalaxmi STEAM Club · Built for learning and innovation</p>
      </div>
    </main>
  );
}

function AdminSidebar({
  onNavigate,
  mobileOpen,
}: {
  onNavigate?: () => void;
  mobileOpen: boolean;
}) {
  return (
    <>
      {mobileOpen && <button className="steam-sidebar-scrim" aria-label="Close navigation" onClick={onNavigate} />}
      <aside className={`steam-sidebar ${mobileOpen ? 'is-open' : ''}`}>
        <div className="steam-sidebar-brand">
          <div className="steam-brand-mark"><GraduationCap size={23} /></div>
          <div className="min-w-0">
            <strong>Durgalaxmi</strong>
            <span>STEAM Club Admin</span>
          </div>
          <button className="steam-icon-button steam-sidebar-close" onClick={onNavigate} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div className="steam-sidebar-scroll">
          <p className="steam-nav-label">WORKSPACE</p>
          <NavLink to="/admin" end onClick={onNavigate} className={({ isActive }) => `steam-nav-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} /><span>Overview</span>
          </NavLink>

          <p className="steam-nav-label mt-7">CONTENT MANAGEMENT</p>
          {adminResources.filter((resource) => resource.key !== 'messages').map((resource) => {
            const Icon = resource.icon;
            return (
              <NavLink
                key={resource.key}
                to={`/admin/${resource.key}`}
                onClick={onNavigate}
                className={({ isActive }) => `steam-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} /><span>{resource.title}</span>
              </NavLink>
            );
          })}

          <p className="steam-nav-label mt-7">COMMUNICATION</p>
          {adminResources.filter((resource) => resource.key === 'messages').map((resource) => {
            const Icon = resource.icon;
            return (
              <NavLink
                key={resource.key}
                to={`/admin/${resource.key}`}
                onClick={onNavigate}
                className={({ isActive }) => `steam-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} /><span>{resource.title}</span>
              </NavLink>
            );
          })}
        </div>

        <div className="steam-sidebar-bottom">
          <div className="steam-sidebar-help">
            <div className="steam-help-icon"><CircleHelp size={17} /></div>
            <div><strong>Need help?</strong><span>Contact your system administrator</span></div>
          </div>
          <a href="https://durgalaxmi-steam-club-backend.onrender.com/admin/" target="_blank" rel="noreferrer" className="steam-secondary-link">
            <ExternalLink size={15} /> Open Django Admin
          </a>
        </div>
      </aside>
    </>
  );
}

function AdminShell({
  user,
  onLogout,
  children,
}: {
  user: AdminUser;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="steam-admin min-h-screen">
      <AdminSidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
      <div className="steam-admin-main">
        <header className="steam-topbar">
          <div className="flex min-w-0 items-center gap-3">
            <button className="steam-icon-button steam-mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
              <Menu size={20} />
            </button>
            <div className="steam-breadcrumb">
              <span>STEAM Club</span><ChevronRight size={14} /><strong>{location.pathname === '/admin' ? 'Overview' : findAdminResource(location.pathname.split('/').filter(Boolean)[1] || '')?.title || 'Workspace'}</strong>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <a className="steam-icon-button" href="https://durgalaxmi-steam-club-backend.onrender.com/" target="_blank" rel="noreferrer" aria-label="Open API status" title="API status">
              <Activity size={18} />
            </a>
            <div className="steam-user-chip">
              <div className="steam-user-avatar">{(user.username || 'A').slice(0, 1).toUpperCase()}</div>
              <div className="steam-user-meta"><strong>{user.username}</strong><span>{user.is_superuser ? 'Super administrator' : 'Staff administrator'}</span></div>
            </div>
            <button className="steam-icon-button" onClick={onLogout} title="Sign out" aria-label="Sign out">
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="steam-admin-content">{children}</main>
        <footer className="steam-admin-footer">
          <span>© {new Date().getFullYear()} Durgalaxmi STEAM Club</span>
          <span>Administration workspace</span>
        </footer>
      </div>
    </div>
  );
}

function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const response = await adminRequest<DashboardData>('/api/admin/dashboard/');
      setData(response);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
  }, []);

  const counts = data?.counts ?? {};

  return (
    <div className="steam-page-enter">
      <div className="steam-page-heading">
        <div>
          <p className="steam-eyebrow">CLUB OVERVIEW</p>
          <h1>Good to see you.</h1>
          <p>Here is what is happening across your STEAM Club website.</p>
        </div>
        <button className="steam-outline-button" onClick={() => void loadDashboard()} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh data
        </button>
      </div>

      {error && <div className="steam-alert steam-alert-error mb-5">{error}</div>}

      <div className="steam-welcome-strip">
        <div>
          <div className="steam-welcome-kicker"><Sparkles size={15} /> YOUR CLUB, AT A GLANCE</div>
          <h2>One place to manage your club's digital presence.</h2>
          <p>Publish stories, maintain your team directory, update events, and keep your media library organized.</p>
        </div>
        <div className="steam-welcome-art"><GraduationCap size={82} strokeWidth={1.1} /></div>
      </div>

      <section className="steam-section-block">
        <div className="steam-section-title">
          <div><h2>Content overview</h2><p>Live totals from your existing Django database</p></div>
          <span className="steam-live-indicator"><span /> Live data</span>
        </div>
        <div className="steam-stats-grid">
          {statItems.map((item) => {
            const resource = item.key === 'events' ? 'events' : item.key === 'gallery_items' ? 'gallery' : item.key === 'team_members' ? 'team' : item.key === 'published_news' ? 'news' : item.key === 'projects' ? 'projects' : 'messages';
            const Icon = item.key === 'events' ? CalendarDays : item.key === 'gallery_items' ? Images : item.key === 'team_members' ? Users : item.key === 'published_news' ? Newspaper : item.key === 'projects' ? FolderKanban : MessageSquare;
            return (
              <Link to={`/admin/${resource}`} key={item.key} className={`steam-stat-card stat-${item.color}`}>
                <div className="steam-stat-top">
                  <div className="steam-stat-icon"><Icon size={19} /></div>
                  <ArrowUpRightIcon />
                </div>
                <strong>{loading ? '—' : (counts[item.key] ?? 0).toLocaleString()}</strong>
                <span>{item.label}</span>
                <small>{item.caption}</small>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="steam-dashboard-columns">
        <section className="steam-panel">
          <div className="steam-panel-heading">
            <div><h2>Recent events</h2><p>Recently added activities</p></div>
            <Link to="/admin/events" className="steam-text-link">View all <ArrowRight size={14} /></Link>
          </div>
          {loading ? <div className="steam-loading-lines"><i /><i /><i /></div> : data?.recent_events.length ? (
            <div className="steam-activity-list">
              {data.recent_events.map((event) => (
                <div key={event.id} className="steam-activity-row">
                  <div className="steam-activity-icon"><CalendarDays size={17} /></div>
                  <div className="min-w-0 flex-1"><strong>{event.title}</strong><span>{formatDate(event.event_date)}</span></div>
                  <span className={`steam-status-pill ${event.active ? 'is-active' : 'is-muted'}`}>{event.active ? 'Active' : 'Hidden'}</span>
                </div>
              ))}
            </div>
          ) : <div className="steam-empty-small">No event records found yet.</div>}
        </section>

        <section className="steam-panel">
          <div className="steam-panel-heading">
            <div><h2>Latest messages</h2><p>Recent contact form submissions</p></div>
            <Link to="/admin/messages" className="steam-text-link">Open inbox <ArrowRight size={14} /></Link>
          </div>
          {loading ? <div className="steam-loading-lines"><i /><i /><i /></div> : data?.recent_messages.length ? (
            <div className="steam-message-list">
              {data.recent_messages.map((message) => (
                <div key={message.id} className="steam-message-row">
                  <div className="steam-message-avatar">{message.name.slice(0, 1).toUpperCase()}</div>
                  <div className="min-w-0 flex-1"><strong>{message.name}</strong><span>{message.subject || message.email}</span></div>
                  <small>{new Intl.DateTimeFormat('en-NP', { dateStyle: 'medium' }).format(new Date(message.created_at))}</small>
                </div>
              ))}
            </div>
          ) : <div className="steam-empty-small">Your inbox is clear.</div>}
        </section>
      </div>

      <section className="steam-section-block">
        <div className="steam-section-title">
          <div><h2>Quick access</h2><p>Jump directly into a content workspace</p></div>
        </div>
        <div className="steam-quick-grid">
          {adminResources.filter((resource) => !['event-gallery', 'testimonials', 'project-images'].includes(resource.key)).map((resource) => {
            const Icon = resource.icon;
            return <Link to={`/admin/${resource.key}`} className="steam-quick-link" key={resource.key}><span><Icon size={18} /></span><strong>{resource.title}</strong><ArrowRight size={16} /></Link>;
          })}
        </div>
      </section>
    </div>
  );
}

function ArrowUpRightIcon() {
  return <ArrowRight size={15} className="steam-stat-arrow" />;
}

function ResourcePage({ resource }: { resource: AdminResource }) {
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editorRecord, setEditorRecord] = useState<AdminRecord | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  async function loadRecords() {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set('search', search);
    try {
      const result = await adminRequest<PageResult | AdminRecord[]>(`${resource.endpoint}?${params.toString()}`);
      if (Array.isArray(result)) {
        setRecords(result);
        setCount(result.length);
      } else {
        setRecords(result.results ?? []);
        setCount(result.count ?? 0);
      }
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRecords();
  }, [resource.key, page, search, refreshKey]);

  async function saveRecord(values: FormData) {
    if (resource.readOnly) return;
    setSaving(true);
    setActionError('');
    try {
      if (editorRecord && editorRecord.id !== undefined) {
        await adminRequest(`${resource.endpoint}${editorRecord.id}/`, {
          method: 'PATCH',
          body: values,
        });
      } else {
        await adminRequest(resource.endpoint, {
          method: 'POST',
          body: values,
        });
      }
      setEditorRecord(undefined);
      setRefreshKey((value) => value + 1);
    } catch (saveError) {
      setActionError(errorMessage(saveError));
      throw saveError;
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(record: AdminRecord) {
    if (record.id === undefined) return;
    const name = String(record.title ?? record.full_name ?? record.name ?? record.id);
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setActionError('');
    try {
      await adminRequest(`${resource.endpoint}${record.id}/`, { method: 'DELETE' });
      setRefreshKey((value) => value + 1);
    } catch (deleteError) {
      setActionError(errorMessage(deleteError));
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  const firstRecord = records[0];
  const emptyState = useMemo(() => resource.readOnly
    ? 'New contact messages will appear here.'
    : `No ${resource.title.toLowerCase()} found. Add your first record to get started.`, [resource]);

  return (
    <div className="steam-page-enter">
      <div className="steam-page-heading">
        <div>
          <p className="steam-eyebrow">CONTENT WORKSPACE</p>
          <h1>{resource.title}</h1>
          <p>{resource.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="steam-outline-button" onClick={() => setRefreshKey((value) => value + 1)} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          {!resource.readOnly && (
            <button className="steam-primary-button" onClick={() => { setActionError(''); setEditorRecord(null); }}>
              <Plus size={17} /> Add {resource.singular}
            </button>
          )}
        </div>
      </div>

      <div className="steam-list-toolbar">
        <div className="steam-list-count"><strong>{count.toLocaleString()}</strong><span>records</span></div>
        <form onSubmit={submitSearch} className="steam-search-form">
          <Search size={17} />
          <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder={`Search ${resource.title.toLowerCase()}…`} />
          <button type="submit">Search</button>
        </form>
      </div>

      {error && <div className="steam-alert steam-alert-error mb-4">{error}</div>}
      {actionError && <div className="steam-alert steam-alert-error mb-4">{actionError}</div>}

      <section className="steam-table-panel">
        {loading ? (
          <div className="steam-table-loading"><RefreshCw size={20} className="animate-spin" /><span>Loading records…</span></div>
        ) : records.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="steam-data-table">
                <thead><tr><th className="w-14">ID</th>{resource.columns.map((column) => <th key={column}>{column.replaceAll('_', ' ')}</th>)}<th className="text-right">Actions</th></tr></thead>
                <tbody>
                  {records.map((record, index) => (
                    <tr key={String(record.id ?? index)}>
                      <td className="steam-id-cell">#{String(record.id ?? '—')}</td>
                      {resource.columns.map((column) => {
                        const value = record[column];
                        const isStatus = typeof value === 'boolean' || column === 'status' || column === 'stage';
                        const display = column === 'event' || column === 'project'
                          ? formatCell(value, column)
                          : formatCell(value, column);
                        return (
                          <td key={column}>
                            {isStatus ? <span className={`steam-status-pill ${String(value) === 'true' || value === 'published' || value === 'completed' ? 'is-active' : 'is-muted'}`}>{display}</span> : <span className="steam-table-cell">{display}</span>}
                          </td>
                        );
                      })}
                      <td>
                        <div className="steam-row-actions">
                          {!resource.readOnly && <button className="steam-row-action" onClick={() => { setActionError(''); setEditorRecord(record); }} aria-label={`Edit record ${record.id}`} title="Edit"><FileText size={16} /></button>}
                          {!resource.readOnly && <button className="steam-row-action is-danger" onClick={() => void deleteRecord(record)} aria-label={`Delete record ${record.id}`} title="Delete"><X size={16} /></button>}
                          {resource.readOnly && <span className="text-xs text-slate-400">Read only</span>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="steam-table-footer">
              <span>Showing {records.length} of {count} records</span>
              <div className="flex items-center gap-2">
                <button className="steam-page-button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft size={16} /> Previous</button>
                <span className="steam-page-number">Page {page}</span>
                <button className="steam-page-button" disabled={records.length < 25 || page * 25 >= count} onClick={() => setPage((value) => value + 1)}>Next <ChevronRight size={16} /></button>
              </div>
            </div>
          </>
        ) : (
          <div className="steam-empty-state">
            <div className="steam-empty-icon"><resource.icon size={25} /></div>
            <h2>No records yet</h2>
            <p>{emptyState}</p>
            {!resource.readOnly && <button className="steam-primary-button" onClick={() => setEditorRecord(null)}><Plus size={16} /> Add {resource.singular}</button>}
          </div>
        )}
      </section>

      {editorRecord !== undefined && !resource.readOnly && (
        <RecordEditor
          resource={resource}
          record={editorRecord ?? undefined}
          saving={saving}
          onClose={() => setEditorRecord(undefined)}
          onSave={saveRecord}
        />
      )}
    </div>
  );
}

function RecordEditor({
  resource,
  record,
  saving,
  onClose,
  onSave,
}: {
  resource: AdminResource;
  record?: AdminRecord;
  saving: boolean;
  onClose: () => void;
  onSave: (values: FormData) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string | boolean | File>>(() =>
    Object.fromEntries(resource.fields.filter((field) => field.type !== 'file').map((field) => [field.name, initialFieldValue(field, record)]))
  );
  const [files, setFiles] = useState<Record<string, File>>({});
  const [error, setError] = useState('');

  function updateValue(name: string, value: string | boolean) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function buildPayload(): FormData {
    const payload = new FormData();
    for (const field of resource.fields) {
      if (field.type === 'file') {
        const file = files[field.name];
        if (file) payload.append(field.name, file);
        continue;
      }
      const value = values[field.name];
      if (value === undefined) continue;
      if (typeof value === 'boolean') {
        payload.append(field.name, value ? 'true' : 'false');
        continue;
      }
      if (value === '' && ['date', 'datetime-local', 'event', 'project', 'start_date', 'completion_date'].includes(field.name)) {
        continue;
      }
      payload.append(field.name, String(value));
    }

    if (resource.key === 'events' && !String(values.slug ?? '').trim()) {
      payload.set('slug', slugify(String(values.title ?? 'event')) || 'event');
    }
    return payload;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      await onSave(buildPayload());
    } catch (saveError) {
      setError(errorMessage(saveError));
    }
  }

  return (
    <div className="steam-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="steam-editor-modal" role="dialog" aria-modal="true" aria-labelledby="steam-editor-title">
        <header className="steam-editor-header">
          <div>
            <p className="steam-eyebrow">{record ? 'UPDATE CONTENT' : 'CREATE CONTENT'}</p>
            <h2 id="steam-editor-title">{record ? 'Edit' : 'Add'} {resource.singular}</h2>
            <p>{resource.title}</p>
          </div>
          <button className="steam-icon-button" onClick={onClose} aria-label="Close editor"><X size={19} /></button>
        </header>
        <form onSubmit={handleSubmit} className="steam-editor-form">
          <div className="steam-editor-fields">
            {resource.fields.map((field) => {
              const value = values[field.name];
              const currentFile = record && field.preview ? record[field.preview] : null;
              if (field.type === 'checkbox') {
                return (
                  <label className="steam-checkbox-field" key={field.name}>
                    <input type="checkbox" checked={Boolean(value)} onChange={(event) => updateValue(field.name, event.target.checked)} />
                    <span><strong>{field.label}</strong>{field.help && <small>{field.help}</small>}</span>
                  </label>
                );
              }
              if (field.type === 'file') {
                return (
                  <label className="steam-form-field" key={field.name}>
                    <span>{field.label}{field.required && <b> *</b>}</span>
                    <input
                      type="file"
                      accept={field.accept}
                      required={field.required && !record}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setFiles((current) => ({ ...current, [field.name]: file }));
                      }}
                    />
                    {files[field.name] && <small>Selected: {files[field.name].name}</small>}
                    {!files[field.name] && typeof currentFile === 'string' && currentFile && <small>Current file: <a href={currentFile} target="_blank" rel="noreferrer">Preview existing media</a></small>}
                    {field.help && <small>{field.help}</small>}
                  </label>
                );
              }
              if (field.type === 'textarea') {
                return (
                  <label className="steam-form-field steam-form-field-wide" key={field.name}>
                    <span>{field.label}{field.required && <b> *</b>}</span>
                    <textarea rows={4} required={field.required} value={String(value ?? '')} onChange={(event) => updateValue(field.name, event.target.value)} />
                    {field.help && <small>{field.help}</small>}
                  </label>
                );
              }
              if (field.type === 'select') {
                return (
                  <label className="steam-form-field" key={field.name}>
                    <span>{field.label}{field.required && <b> *</b>}</span>
                    <select required={field.required} value={String(value ?? '')} onChange={(event) => updateValue(field.name, event.target.value)}>
                      <option value="">Choose an option</option>
                      {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                    {field.help && <small>{field.help}</small>}
                  </label>
                );
              }
              return (
                <label className="steam-form-field" key={field.name}>
                  <span>{field.label}{field.required && <b> *</b>}</span>
                  <input
                    type={field.type}
                    required={field.required}
                    min={field.type === 'number' ? 0 : undefined}
                    value={String(value ?? '')}
                    onChange={(event) => updateValue(field.name, event.target.value)}
                  />
                  {field.help && <small>{field.help}</small>}
                </label>
              );
            })}
          </div>
          {error && <div className="steam-alert steam-alert-error">{error}</div>}
          <footer className="steam-editor-actions">
            <button type="button" className="steam-outline-button" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="steam-primary-button" disabled={saving}>
              {saving ? <RefreshCw className="animate-spin" size={16} /> : <Check size={16} />}
              {saving ? 'Saving…' : record ? 'Save changes' : 'Create record'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function AdminLoading() {
  return <main className="steam-admin min-h-screen grid place-items-center"><div className="steam-loading-card"><RefreshCw className="animate-spin" size={22} /><span>Checking secure admin session…</span></div></main>;
}

export default function AdminApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const isLoginPage = /\/admin\/login\/?$/.test(location.pathname);
  const sectionKey = location.pathname.split('/').filter(Boolean)[1] || '';
  const resource = findAdminResource(sectionKey);

  useEffect(() => {
    let mounted = true;
    getAdminUser()
      .then((currentUser) => { if (mounted) setUser(currentUser); })
      .catch(() => { if (mounted) setUser(null); })
      .finally(() => { if (mounted) setChecking(false); });
    return () => { mounted = false; };
  }, []);

  async function handleLogout() {
    await adminLogout();
    setUser(null);
    navigate('/admin/login', { replace: true });
  }

  if (checking) return <AdminLoading />;

  if (isLoginPage) {
    if (user) return <Navigate to="/admin" replace />;
    return <AdminLoginPage onAuthenticated={(authenticatedUser) => {
      setUser(authenticatedUser);
      navigate('/admin', { replace: true });
    }} />;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <AdminShell user={user} onLogout={() => void handleLogout()}>
      {!sectionKey ? <DashboardPage /> : resource ? <ResourcePage key={resource.key} resource={resource} /> : (
        <div className="steam-empty-state"><h2>Workspace not found</h2><Link to="/admin" className="steam-text-link">Return to overview</Link></div>
      )}
    </AdminShell>
  );
}
