import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BellRing,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Printer,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  DashboardStats,
  Paginated,
  ReportSummary,
  RequestListRow,
  ScheduleResponse,
} from '@vams/shared';
import { STATUS_LABELS } from '@vams/shared';
import { useAuth } from '../auth/AuthProvider';
import { api } from '../lib/api';
import { addDays, formatDate, formatTime, istToday, timeAgo, truncate } from '../lib/format';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingBlock,
  PageHeader,
  SectionCard,
  StatusBadge,
} from '../components/ui';

export function DashboardPage() {
  const { user, can } = useAuth();
  const today = istToday();

  const statsQuery = useQuery({
    queryKey: ['stats'],
    queryFn: () => api<DashboardStats>('/requests/stats'),
  });
  const summaryQuery = useQuery({
    queryKey: ['reports', 'summary', 'dashboard', today],
    queryFn: () => api<ReportSummary>(`/reports/summary?from=${today}&to=${today}`),
    enabled: can('report:read'),
  });
  const scheduleQuery = useQuery({
    queryKey: ['requests', 'schedule', today],
    queryFn: () => api<ScheduleResponse>(`/requests/schedule?date=${today}`),
    enabled: Boolean(user),
  });
  const pendingQuery = useQuery({
    queryKey: ['requests', 'dashboard', 'pending'],
    queryFn: () =>
      api<Paginated<RequestListRow>>(
        '/requests?status=PENDING_APPROVAL&pageSize=5&page=1&sort=requestDate&dir=asc',
      ),
    enabled: can('request:decide'),
  });
  const recentQuery = useQuery({
    queryKey: ['requests', 'dashboard', 'recent'],
    queryFn: () => api<Paginated<RequestListRow>>('/requests?pageSize=6&page=1'),
  });

  const stats = statsQuery.data;
  const summary = summaryQuery.data;
  const schedule = scheduleQuery.data;
  const pending = pendingQuery.data;
  const recent = recentQuery.data;

  const cards = [
    {
      label: 'Pending approval',
      value: stats?.byStatus.PENDING_APPROVAL ?? 0,
      icon: Clock3,
      tone: 'bg-amber-50 text-amber-700',
      hint: stats?.pendingOldestDays ? `Oldest waiting ${stats.pendingOldestDays} day(s)` : 'Queue is clear',
      href: can('request:decide') ? '/queue' : '/register?status=PENDING_APPROVAL',
    },
    {
      label: "Today's appointments",
      value: stats?.todayAppointments ?? 0,
      icon: CalendarClock,
      tone: 'bg-sky-50 text-sky-700',
      hint: formatDate(today),
      href: `/register?assignedFrom=${today}&assignedTo=${today}`,
    },
    {
      label: summary ? 'Materialized this month' : 'Materialized visits',
      value: summary?.materializedThisMonth ?? stats?.byStatus.MATERIALIZED ?? 0,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
      hint: summary ? 'Completed visits this month' : 'Completed visits on record',
      href: '/register?status=MATERIALIZED',
    },
    {
      label: 'Notification failures',
      value: stats?.notificationFailures ?? 0,
      icon: BellRing,
      tone: 'bg-rose-50 text-rose-700',
      hint: stats?.notificationsPending ? `${stats.notificationsPending} awaiting dispatch` : 'No pending sends',
      href: '/register?notificationStatus=FAILED',
    },
  ];

  return (
    <>
      <PageHeader
        title={`Good day, ${user?.name.split(' ')[0] ?? 'colleague'}`}
        description="A live view of visitor requests, today's appointments and notification health."
        actions={
          <>
            {can('request:create') ? (
              <Link to="/requests/new">
                <Button>
                  <UserPlus className="size-4" />
                  New request
                </Button>
              </Link>
            ) : null}
            {can('request:decide') && (stats?.byStatus.PENDING_APPROVAL ?? 0) > 0 ? (
              <Link to="/queue">
                <Button variant="secondary">
                  <ClipboardCheck className="size-4" />
                  Review queue
                </Button>
              </Link>
            ) : null}
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} to={card.href} className="group">
            <Card className="h-full p-4 transition group-hover:border-brand-200 group-hover:shadow-md">
              <div className="flex items-start justify-between">
                <span className={`flex size-9 items-center justify-center rounded-lg ${card.tone}`}>
                  <card.icon className="size-4.5" />
                </span>
                <span className="text-2xl font-bold tabular-nums tracking-tight text-slate-900">
                  {card.value}
                </span>
              </div>
              <p className="mt-3 text-[13px] font-semibold text-slate-700">{card.label}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{card.hint}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-5">
          {can('request:decide') ? (
            <SectionCard
              title="Awaiting the Secretary's review"
              description="Oldest requests first -- approve with a slot or reject with a reason."
              icon={ClipboardCheck}
              actions={
                <Link to="/queue" className="text-xs font-semibold text-brand-700 hover:underline">
                  Open queue â†’
                </Link>
              }
              bodyClassName="p-0"
            >
              {pendingQuery.isLoading ? (
                <LoadingBlock />
              ) : !pending || pending.items.length === 0 ? (
                <EmptyState
                  title="No requests awaiting approval"
                  description="New peshi entries will appear here automatically."
                  icon={CheckCircle2}
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {pending.items.map((row) => (
                    <Link
                      key={row.id}
                      to={`/requests/${row.id}`}
                      className="flex flex-wrap items-start gap-3 px-5 py-3.5 transition hover:bg-slate-50"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-slate-800">{row.visitorName}</p>
                          <span className="text-[11px] text-slate-400">{row.reference}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {row.visitorDesignation ? `${row.visitorDesignation} · ` : ''}
                          {row.visitorOrganization ?? '--'}
                        </p>
                        <p className="mt-1 text-xs text-slate-600">{truncate(row.purpose, 110)}</p>
                      </div>
                      <div className="text-right">
                        <StatusBadge status={row.status} short />
                        <p className="mt-1 text-[10px] text-slate-400">
                          Entered {timeAgo(row.requestDate)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
          ) : (
            <SectionCard
              className="min-w-0"
              title="Latest register activity"
              description="Requests recently entered at the peshi."
              icon={Users}
              actions={
                <Link to="/register" className="text-xs font-semibold text-brand-700 hover:underline">
                  View register â†’
                </Link>
              }
              bodyClassName="p-0"
            >
              {recentQuery.isLoading ? (
                <LoadingBlock />
              ) : !recent || recent.items.length === 0 ? (
                <EmptyState
                  title="No appointment requests yet"
                  description="Enter the first request to start the register."
                  action={
                    can('request:create') ? (
                      <Link to="/requests/new">
                        <Button size="sm">New request</Button>
                      </Link>
                    ) : undefined
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {recent.items.map((row) => (
                    <Link
                      key={row.id}
                      to={`/requests/${row.id}`}
                      className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {row.visitorName}
                        </p>
                        <p className="truncate text-xs text-slate-500">{truncate(row.purpose, 85)}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <StatusBadge status={row.status} short />
                        <p className="mt-1 text-[10px] text-slate-400">{timeAgo(row.requestDate)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </SectionCard>
          )}

          <SectionCard
            className="min-w-0"
            title="Requests by status"
            description="All-time distribution across the four register lists."
            icon={Users}
          >
            {statsQuery.isLoading ? (
              <LoadingBlock />
            ) : (
              <div className="space-y-3">
                {Object.entries(stats?.byStatus ?? {}).map(([status, count]) => {
                  const typed = status as keyof NonNullable<DashboardStats['byStatus']>;
                  const total = stats?.totalRequests || 1;
                  const percent = Math.round((Number(count) / total) * 100);
                  return (
                    <Link
                      key={status}
                      to={`/register?status=${status}`}
                      title={`Show ${STATUS_LABELS[typed]} requests`}
                      className="group -mx-2 block rounded-lg px-2 py-1.5 transition hover:bg-slate-50"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="flex min-w-0 items-center gap-1.5 font-medium text-slate-600">
                          <span className="truncate">{STATUS_LABELS[typed]}</span>
                          <ChevronRight className="size-3 shrink-0 text-slate-300 opacity-0 transition group-hover:opacity-100" />
                        </span>
                        <span className="shrink-0 tabular-nums text-slate-500">
                          {count} · {percent}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={
                            typed === 'PENDING_APPROVAL'
                              ? 'h-full rounded-full bg-amber-400'
                              : typed === 'APPROVED'
                                ? 'h-full rounded-full bg-sky-500'
                                : typed === 'MATERIALIZED'
                                  ? 'h-full rounded-full bg-emerald-500'
                                  : 'h-full rounded-full bg-rose-400'
                          }
                          style={{ width: `${Math.max(2, percent)}%` }}
                        />
                      </div>
                    </Link>
                  );
                })}
                <p className="pt-1 text-[11px] text-slate-400">
                  {stats?.totalRequests ?? 0} total requests across the register.
                </p>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="min-w-0 space-y-5">
          <Card className="w-full min-w-0 overflow-hidden border-brand-700 bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 text-white shadow-lg">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 text-white ring-1 ring-white/20">
                  <CalendarDays className="size-4.5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold tracking-wide text-white">Today's schedule</h2>
                  <p className="mt-0.5 text-xs text-brand-100/85">{formatDate(today)}</p>
                </div>
              </div>
              {can('report:read') ? (
                <Link to={`/print/schedule?date=${today}`} target="_blank">
                  <Button variant="secondary" size="sm">
                    <Printer className="size-3.5" />
                    Print
                  </Button>
                </Link>
              ) : null}
            </div>
            <div className="p-0">
              {scheduleQuery.isLoading ? (
                <p className="px-5 py-8 text-center text-xs text-brand-100/80">Loading schedule...</p>
              ) : !schedule || schedule.items.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-sm font-semibold text-white">No appointments today</p>
                  <p className="mt-1 text-xs text-brand-100/70">
                    Approved slots for today will appear here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-white/10">
                  {schedule.items.map((item) => (
                    <li key={item.reference} className="flex gap-3 px-5 py-3">
                      <span className="mt-0.5 w-16 shrink-0 text-xs font-bold tabular-nums text-amber-300">
                        {formatTime(item.time)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-white">
                          {item.visitorName}
                        </p>
                        <p className="truncate text-[11px] text-brand-100/80">
                          {item.organization ?? item.designation ?? '--'}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border-t border-white/10 px-5 py-2.5">
              <Link
                to={`/register?assignedFrom=${today}&assignedTo=${today}`}
                className="text-[11px] font-semibold text-brand-100 transition hover:text-white hover:underline"
              >
                View all appointments today
              </Link>
            </div>
          </Card>

          <SectionCard
            className="min-w-0"
            title="Next 7 days"
            description="Approved appointments by date. Select a day to open it in the register."
            icon={CalendarClock}
            actions={
              <Link
                to={`/register?assignedFrom=${today}&assignedTo=${addDays(today, 6)}`}
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                View all
              </Link>
            }
            bodyClassName="p-0"
          >
            {statsQuery.isLoading ? (
              <LoadingBlock />
            ) : (
              <div className="divide-y divide-slate-100">
                {(stats?.upcomingNextDays ?? []).map((day) => (
                  <Link
                    key={day.date}
                    to={`/register?assignedFrom=${day.date}&assignedTo=${day.date}`}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 transition hover:bg-slate-50 sm:px-5"
                  >
                    <span className="min-w-0 truncate text-xs font-medium text-slate-600">{formatDate(day.date)}</span>
                    <span className="flex shrink-0 items-center gap-2">
                      <Badge tone={day.count > 0 ? 'blue' : 'slate'}>{day.count} booked</Badge>
                      <ChevronRight className="size-3.5 text-slate-300" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </SectionCard>

          {summary ? (
            <SectionCard
              className="min-w-0"
              title="Notification health"
              description="Delivery performance in the selected period."
              icon={BellRing}
            >
              <div className="grid min-w-0 grid-cols-2 gap-2 text-center">
                {[
                  { label: 'Delivered', value: summary.notifications.delivered, tone: 'text-emerald-700' },
                  { label: 'Sent', value: summary.notifications.sent, tone: 'text-sky-700' },
                  { label: 'Queued', value: summary.notifications.queued, tone: 'text-amber-700' },
                  { label: 'Failed', value: summary.notifications.failed, tone: 'text-rose-700' },
                ].map((item) => (
                  <div key={item.label} className="min-w-0 rounded-lg border border-slate-100 bg-white p-2.5">
                    <p className={`text-lg font-bold tabular-nums ${item.tone}`}>{item.value}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">{item.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <Alert tone={summary.notifications.successRate >= 95 ? 'success' : 'warning'}>
                  {summary.notifications.successRate}% delivery success for the period.
                </Alert>
              </div>
            </SectionCard>
          ) : null}
        </div>
      </div>

      {can('request:create') && !can('request:decide') ? (
        <p className="mt-6 text-[11px] text-slate-400">
          Tip: when a returning visitor gives their mobile number, the intake form finds their profile
          and fills the remaining fields automatically.
        </p>
      ) : null}
    </>
  );
}
