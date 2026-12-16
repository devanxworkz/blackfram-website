import { Link } from 'react-router-dom';
import { Badge, EmptyState, PageHeader, Panel, Skeleton, Stat } from '../../components/ui';
import { IconArrowRight } from '../../components/icons';
import { ErrorBanner } from '../../components/admin/AdminBits';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { formatMoney, formatNumber } from '../../lib/format';
import type { AdminOverviewData } from '../../lib/types';

interface AdminSubRow {
  id: string;
  username: string | null;
  plan_key: string;
  status: string;
  currency: string;
  amount_minor: number;
  current_period_end: string | null;
}

export default function AdminBilling() {
  const { data, loading, error } = useAsync(() => api.get<AdminOverviewData>('/api/admin/overview'));
  const subs = useAsync(() => api.get<{ subscriptions: AdminSubRow[] }>('/api/admin/subscriptions'));

  const subRows = subs.data?.subscriptions ?? [];
  const proCount = subRows.filter((s) => s.plan_key === 'pro' && s.status === 'active').length;

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Admin"
        title="Plans & Billing"
        description="Real subscription state across the platform."
        actions={
          <Badge tone={proCount > 0 ? 'success' : 'muted'} dot>
            {proCount} active Pro
          </Badge>
        }
      />

      {error && <ErrorBanner message={error} />}

      <Panel className="p-6">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {loading || !data ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)
          ) : (
            <>
              <Stat label="Total creators" value={formatNumber(data.totals.creators)} hint="All accounts" />
              <Stat label="Active Pro" value={formatNumber(proCount)} hint="Verified subscriptions" />
              <Stat label="Live storefronts" value={formatNumber(data.totals.published)} hint="Visible today" />
              <Stat label="Suspended" value={formatNumber(data.totals.suspended)} hint="Accounts on hold" />
            </>
          )}
        </div>
      </Panel>

      <Panel className="overflow-x-auto p-0">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-lg text-text">Subscriptions ({subRows.length})</h2>
          <Link to="/admin/creators" className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline">
            Manage creators <IconArrowRight />
          </Link>
        </div>
        {subRows.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No subscription records yet" hint="Creator checkouts and plan upgrades will appear here." />
          </div>
        ) : (
          <table className="w-full min-w-[580px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                {['Creator', 'Plan', 'Status', 'Amount', 'Period end'].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3">
                    <span className="label-mono text-[10px]">{h}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {subRows.map((s) => (
                <tr key={s.id} className="hover:bg-surface">
                  <td className="px-4 py-3 font-mono text-xs text-text">{s.username ? `/u/${s.username}` : '—'}</td>
                  <td className="px-4 py-3 capitalize font-semibold text-text">{s.plan_key}</td>
                  <td className="px-4 py-3">
                    <Badge tone={s.status === 'active' ? 'success' : s.status === 'past_due' ? 'warning' : 'muted'}>
                      {s.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-text">{formatMoney(s.amount_minor, s.currency) ?? '—'}</td>
                  <td className="px-4 py-3 text-text-muted">{s.current_period_end ? s.current_period_end.slice(0, 10) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}
