import { useAuth } from '../../hooks/useAuth';

const STAT_SLOTS = [
  { id: 'total-users', label: 'Total Users', hint: 'metric widget' },
  { id: 'active-sessions', label: 'Active Sessions', hint: 'metric widget' },
  { id: 'revenue', label: 'Revenue', hint: 'metric widget' },
  { id: 'open-tickets', label: 'Open Tickets', hint: 'metric widget' },
];

const MAIN_SLOTS = [
  { id: 'activity-chart', label: 'Analytics Chart', hint: 'chart widget', span: 'wide' },
  { id: 'recent-activity', label: 'Recent Activity', hint: 'feed widget', span: 'narrow' },
  { id: 'task-list', label: 'Task List', hint: 'list widget', span: 'narrow' },
  { id: 'team-overview', label: 'Team Overview', hint: 'table widget', span: 'wide' },
];

function WidgetSlot({ label, hint, span }) {
  return (
    <div className={`widget-slot widget-slot--${span || 'default'}`}>
      <div className="widget-slot__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="4" y="4" width="16" height="16" rx="3" strokeDasharray="3 3" />
          <path d="M12 8.5v7M8.5 12h7" strokeLinecap="round" />
        </svg>
      </div>
      <p className="widget-slot__label">{label}</p>
      <p className="widget-slot__hint">{hint} · coming soon</p>
    </div>
  );
}

export default function DashboardHome() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="dashboard-home">
      <div className="dashboard-home__header">
        <div>
          <h1 className="page-title">Welcome back, {firstName} 👋</h1>
          <p className="dashboard-home__subtitle">
            Here's a placeholder home base for your admin dashboard. Widgets will slot into
            this layout as features ship.
          </p>
        </div>
      </div>

      <div className="dashboard-home__stats">
        {STAT_SLOTS.map((slot) => (
          <WidgetSlot key={slot.id} label={slot.label} hint={slot.hint} span="stat" />
        ))}
      </div>

      <div className="dashboard-home__grid">
        {MAIN_SLOTS.map((slot) => (
          <WidgetSlot key={slot.id} label={slot.label} hint={slot.hint} span={slot.span} />
        ))}
      </div>
    </div>
  );
}
