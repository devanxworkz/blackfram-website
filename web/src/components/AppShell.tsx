import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';
import { BrandLogo } from './Brand';
import { ThemeToggle } from './ThemeToggle';
import { Avatar, Button, Dialog, Input, cx } from './ui';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Overview',
  'my-page': 'My Page',
  editor: 'Page Editor',
  admin: 'Admin Console',
  profile: 'Profile',
  links: 'Links',
  products: 'Products',
  appearance: 'Appearance',
  preview: 'Preview & Publish',
  account: 'Settings',
  'media-kit': 'Media Kit',
  audience: 'Audience',
  qr: 'QR Code',
  subscription: 'Subscription',
  creators: 'Creators & users',
  storefronts: 'Storefronts',
  themes: 'Templates & themes',
  content: 'Content',
  moderation: 'Reports & moderation',
  billing: 'Plans & billing',
  analytics: 'Analytics',
  announcements: 'Announcements',
  roles: 'Roles & audit',
  settings: 'Settings',
};

export function AppShell({ variant = 'creator' }: { variant?: 'creator' | 'admin' }) {
  const { user, logout, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [adminQuery, setAdminQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const publicHref = profile ? `/u/${profile.username}` : '/';

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const creatorNav: NavGroup[] = [
    {
      label: 'Workspace',
      items: [
        { to: '/dashboard', label: 'Overview', icon: 'dashboard', end: true },
        { to: '/dashboard/my-page', label: 'My Page', icon: 'web' },
        { to: '/dashboard/editor', label: 'Page Editor', icon: 'edit_note' },
      ],
    },
    {
      label: 'Content & Offer',
      items: [
        { to: '/dashboard/links', label: 'Links', icon: 'link' },
        { to: '/dashboard/content', label: 'Content', icon: 'perm_media' },
        { to: '/dashboard/products', label: 'Products', icon: 'shopping_bag' },
      ],
    },
    {
      label: 'Growth & Brand',
      items: [
        { to: '/dashboard/audience', label: 'Audience', icon: 'group' },
        { to: '/dashboard/media-kit', label: 'Media Kit', icon: 'article' },
        { to: '/dashboard/analytics', label: 'Analytics', icon: 'bar_chart' },
        { to: '/dashboard/qr', label: 'QR Code', icon: 'qr_code_2' },
      ],
    },
    {
      label: 'Billing & Settings',
      items: [
        { to: '/dashboard/subscription', label: 'Subscription', icon: 'workspace_premium' },
        { to: '/dashboard/account', label: 'Settings', icon: 'settings' },
      ],
    },
  ];

  const adminNav: NavGroup[] = [
    {
      label: 'Platform',
      items: [
        { to: '/admin', label: 'Overview', icon: 'dashboard', end: true },
        { to: '/admin/creators', label: 'Creators & users', icon: 'group' },
        { to: '/admin/storefronts', label: 'Storefronts', icon: 'web' },
        { to: '/admin/themes', label: 'Templates & themes', icon: 'palette' },
      ],
    },
    {
      label: 'Trust & safety',
      items: [
        { to: '/admin/content', label: 'Products & content', icon: 'shopping_bag' },
        { to: '/admin/moderation', label: 'Reports & moderation', icon: 'flag' },
      ],
    },
    {
      label: 'Growth',
      items: [
        { to: '/admin/billing', label: 'Plans & billing', icon: 'credit_card' },
        { to: '/admin/analytics', label: 'Analytics', icon: 'bar_chart' },
        { to: '/admin/announcements', label: 'Announcements', icon: 'campaign' },
      ],
    },
    {
      label: 'System',
      items: [
        { to: '/admin/roles', label: 'Roles & audit', icon: 'shield' },
        { to: '/admin/settings', label: 'Settings', icon: 'settings' },
      ],
    },
  ];

  const isAdmin = variant === 'admin' && user?.role === 'admin';
  const groups = isAdmin ? adminNav : creatorNav;

  const segments = location.pathname.split('/').filter(Boolean);
  const pageLabel = SEGMENT_LABELS[segments[segments.length - 1] ?? ''] ?? 'Overview';

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      setLogoutOpen(false);
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  function onAdminSearch(e: FormEvent) {
    e.preventDefault();
    const q = adminQuery.trim();
    navigate(q ? `/admin/creators?q=${encodeURIComponent(q)}` : '/admin/creators');
  }

  const navItem = (item: NavItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cx(
          'flex items-center gap-gutter-sm px-gutter-sm py-1.5 rounded font-label transition-colors duration-state-change',
          collapsed && 'lg:justify-center lg:px-0',
          isActive
            ? 'bg-elevated text-ink border border-border'
            : 'text-ink-muted hover:bg-surface-hover hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cx('material-symbols-outlined text-[18px]', isActive && 'text-accent')}
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <span className={cx('font-label text-label-md truncate', collapsed && 'lg:hidden')}>
            {item.label}
          </span>
        </>
      )}
    </NavLink>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-surface">
      <div className="p-gutter-md flex flex-col gap-gutter-md overflow-y-auto no-scrollbar">
        <div className={cx('px-gutter-sm pt-gutter-xs flex items-center justify-between gap-2', collapsed && 'lg:px-0 lg:justify-center')}>
          <Link to="/" className="flex items-center gap-gutter-sm min-w-0" aria-label="Blackfram home">
            <div className="flex flex-col min-w-0">
              <BrandLogo variant={collapsed ? 'mark' : 'logo'} heightClass="h-6" />
              {!collapsed && (
                <span className="font-mono text-mono-sm text-ink-muted uppercase mt-1">
                  {isAdmin ? 'Admin' : 'Creator OS'}
                </span>
              )}
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex p-1 rounded text-ink-muted hover:text-ink hover:bg-surface-hover transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              {collapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
        </div>

        <nav aria-label={isAdmin ? 'Admin navigation' : 'Workspace navigation'} className="flex flex-col gap-gutter-md">
          {groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-gutter-xs">
              {!collapsed && (
                <span className="px-gutter-sm font-mono text-mono-sm text-ink-muted uppercase">
                  {group.label}
                </span>
              )}
              {group.items.map(navItem)}
            </div>
          ))}

          {user?.role === 'admin' && !isAdmin && (
            <div className="flex flex-col gap-gutter-xs">
              <span className="px-gutter-sm font-mono text-mono-sm text-ink-muted uppercase">
                Platform
              </span>
              <NavLink
                to="/admin"
                className="flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-ink-muted hover:bg-surface-hover hover:text-ink transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span className="font-label text-label-md">Admin console</span>
              </NavLink>
            </div>
          )}
        </nav>
      </div>

      <div className="p-gutter-md border-t border-border flex flex-col gap-gutter-sm">
        <a
          href={publicHref}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-gutter-sm py-gutter-xs rounded bg-elevated border border-border hover:border-border-strong transition-colors duration-state-change"
        >
          <span className="font-mono text-mono-md text-ink truncate">
            {profile ? `/u/${profile.username}` : 'Public page'}
          </span>
          <span className="material-symbols-outlined text-[16px] text-ink-muted shrink-0" aria-hidden="true">
            open_in_new
          </span>
        </a>

        <div className="flex items-center justify-between gap-gutter-sm px-gutter-xs pt-gutter-xs">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <Avatar
              src={profile?.avatarUrl}
              name={profile?.displayName ?? user?.email ?? 'Creator'}
              size={32}
            />
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-ink truncate">
                {profile?.displayName ?? 'Creator'}
              </span>
              <span className="font-body text-body-sm text-ink-muted truncate" title={user?.email}>
                {user?.email}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Log out"
            onClick={() => setLogoutOpen(true)}
            className="p-1.5 rounded text-ink-muted hover:text-ink hover:bg-surface-hover transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-ink flex">
      {/* Left Sidebar (240px expanded / 72px collapsed on desktop) */}
      <aside
        className={cx(
          'shrink-0 bg-surface border-r border-border min-h-screen hidden lg:flex flex-col sticky top-0 h-screen transition-[width] duration-200',
          collapsed ? 'w-[72px]' : 'w-[240px]',
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="animate-drawer-in absolute inset-y-0 left-0 w-[260px] max-w-[86vw] border-r border-border bg-surface shadow-pop">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-elevated border-b border-border px-gutter-lg flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded border border-border text-ink hover:bg-surface"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {open ? 'close' : 'menu'}
              </span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs min-w-0">
              <span className="font-label text-label-md text-ink-muted hidden sm:inline">
                {isAdmin ? 'Admin' : 'Blackfram'}
              </span>
              <span className="text-ink-muted hidden sm:inline">/</span>
              <span className="font-label text-label-md text-ink truncate">{pageLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm">
            {isAdmin ? (
              <form onSubmit={onAdminSearch} className="relative hidden sm:block" role="search">
                <Input
                  type="search"
                  aria-label="Search creators"
                  placeholder="Search creators…"
                  value={adminQuery}
                  onChange={(e) => setAdminQuery(e.target.value)}
                  className="h-9 w-52 py-0 px-3 text-xs xl:w-64"
                />
              </form>
            ) : (
              <span
                role="status"
                className={cx(
                  'inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full',
                  profile?.isPublished
                    ? 'bg-success-soft text-on-success-soft'
                    : 'bg-surface text-ink-muted border border-border',
                )}
              >
                <span
                  className={cx(
                    'w-1.5 h-1.5 rounded-full',
                    profile?.isPublished ? 'bg-success' : 'bg-ink-muted',
                  )}
                  aria-hidden="true"
                />
                <span className="font-label text-label-sm">
                  {profile?.isPublished ? 'Live' : 'Draft'}
                </span>
              </span>
            )}
            <ThemeToggle />
            <Link
              to="/dashboard/account"
              aria-label="Account settings"
              className="flex items-center gap-gutter-xs p-1 rounded-full border border-border bg-elevated hover:bg-surface transition-colors duration-state-change"
            >
              <Avatar
                src={profile?.avatarUrl}
                name={profile?.displayName ?? user?.email ?? 'Creator'}
                size={28}
              />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-6xl w-full mx-auto">
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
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
            <Button variant="danger" loading={loggingOut} onClick={() => void handleLogout()}>
              Log out
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-text">
          You will be signed out of your current session and returned to the login page.
        </p>
      </Dialog>
    </div>
  );
}
