import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useFamilyStore } from '../stores/familyStore';
import { useTaskStore } from '../stores/taskStore';
import { useTaskListStore } from '../stores/taskListStore';
import TaskCard from '../components/TaskCard';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { family, members, loadFamily } = useFamilyStore();
  const { tasks, loadTasks, getMyTasks } = useTaskStore();
  const { loadLists } = useTaskListStore();

  useEffect(() => {
    if (user?.familyId) {
      loadFamily(user.familyId);
      loadTasks(user.familyId);
      loadLists(user.familyId);
    }
  }, [user?.familyId]);

  const myTasks = getMyTasks(user?.id ?? '');
  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const overdueCount = tasks.filter(
    (t) =>
      t.dueDate &&
      t.status !== 'completed' &&
      t.status !== 'cancelled' &&
      new Date(t.dueDate) < new Date()
  ).length;

  const recentTasks = tasks.slice(0, 4);
  const myPendingTasks = myTasks.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div style={styles.page}>
      {/* Page header */}
      <div style={styles.pageHeader}>
        <div>
          <p style={styles.greeting} className="caveat">{greeting},</p>
          <h1 style={styles.title}>{user?.fullName?.split(' ')[0]} 👋</h1>
          <p style={styles.subtitle}>
            {family?.name} · {members.length} members
          </p>
        </div>
        <Link to="/tasks" style={styles.ctaBtn}>
          View all tasks →
        </Link>
      </div>

      {/* Stat cards */}
      <div style={styles.statsRow} className="fade-in">
        {[
          { label: 'Pending', value: pendingCount, color: 'var(--amber)', bg: 'rgba(232,165,58,0.10)', icon: '◷' },
          { label: 'In Progress', value: inProgressCount, color: 'var(--blue-soft)', bg: 'rgba(74,127,181,0.10)', icon: '⟳' },
          { label: 'Completed', value: completedCount, color: 'var(--green-soft)', bg: 'rgba(90,158,106,0.10)', icon: '✓' },
          { label: 'Overdue', value: overdueCount, color: 'var(--red-soft)', bg: 'rgba(232,93,74,0.10)', icon: '⚠' },
        ].map((stat, i) => (
          <div
            key={stat.label}
            style={{ ...styles.statCard, background: stat.bg }}
            className={`fade-in delay-${i + 1}`}
          >
            <div style={{ ...styles.statIcon, color: stat.color }}>{stat.icon}</div>
            <div style={{ ...styles.statValue, color: stat.color }}>{stat.value}</div>
            <div style={styles.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={styles.columns}>
        {/* My tasks column */}
        <div style={styles.column}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>My Tasks</h3>
            <Link to="/tasks?filter=mine" style={styles.seeAll}>See all</Link>
          </div>
          {myPendingTasks.length === 0 ? (
            <div style={styles.empty}>
              <span style={styles.emptyIcon}>✓</span>
              <p style={styles.emptyText}>You're all caught up!</p>
            </div>
          ) : (
            <div style={styles.taskList}>
              {myPendingTasks.map((task, i) => (
                <div key={task.id} className={`fade-in delay-${i + 1}`}>
                  <TaskCard task={task} members={members} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Family activity column */}
        <div style={styles.column}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Family Activity</h3>
            <Link to="/tasks" style={styles.seeAll}>See all</Link>
          </div>
          <div style={styles.taskList}>
            {recentTasks.map((task, i) => (
              <div key={task.id} className={`fade-in delay-${i + 1}`}>
                <TaskCard task={task} members={members} />
              </div>
            ))}
          </div>
        </div>

        {/* Members column */}
        <div style={styles.sideColumn}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Members</h3>
            <Link to="/family" style={styles.seeAll}>Manage</Link>
          </div>
          <div style={styles.memberList}>
            {members.map((m) => {
              const memberTasks = tasks.filter((t) => t.assignedTo === m.id);
              const done = memberTasks.filter((t) => t.status === 'completed').length;
              const total = memberTasks.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div key={m.id} style={styles.memberCard}>
                  <img
                    src={m.avatarUrl ?? `https://api.dicebear.com/7.x/personas/svg?seed=${m.id}`}
                    alt={m.fullName}
                    style={styles.memberAvatar}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(m.fullName)}&background=4E7A4E&color=fff&size=40`;
                    }}
                  />
                  <div style={styles.memberInfo}>
                    <div style={styles.memberName}>
                      {m.fullName}
                      {m.id === user?.id && (
                        <span style={styles.youTag} className="caveat">you</span>
                      )}
                    </div>
                    <div style={styles.memberRole} className="caveat">{m.role}</div>
                    <div style={styles.progressBar}>
                      <div style={{ ...styles.progressFill, width: `${pct}%` }} />
                    </div>
                    <div style={styles.memberStats}>{done}/{total} tasks done</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Invite card */}
          <div style={styles.inviteCard}>
            <div style={styles.inviteText}>
              <span style={styles.inviteIcon}>📨</span>
              <div>
                <div style={styles.inviteTitle}>Invite family</div>
                <div style={styles.inviteSub}>Share your family code</div>
              </div>
            </div>
            <Link to="/family?tab=invite" style={styles.inviteBtn}>
              Get code →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '32px 36px 48px',
    maxWidth: 1280,
    margin: '0 auto',
    width: '100%',
  },
  pageHeader: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  greeting: {
    fontSize: 18,
    color: 'var(--terracotta)',
    marginBottom: 4,
  },
  title: {
    fontSize: 36,
    fontFamily: "'Playfair Display', serif",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: 'var(--ink-light)',
  },
  ctaBtn: {
    padding: '10px 20px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--forest)',
    color: 'var(--cream)',
    fontSize: 14,
    fontWeight: 600,
    textDecoration: 'none',
    display: 'inline-block',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 14,
    marginBottom: 28,
  },
  statCard: {
    borderRadius: 'var(--radius-lg)',
    padding: '20px 22px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    border: '1px solid var(--ink-ghost)',
  },
  statIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 32,
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 12,
    color: 'var(--ink-light)',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    marginTop: 2,
  },
  columns: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 300px',
    gap: 24,
    alignItems: 'start',
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  sideColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "'Playfair Display', serif",
    color: 'var(--ink)',
  },
  seeAll: {
    fontSize: 13,
    color: 'var(--terracotta)',
    fontWeight: 600,
    textDecoration: 'none',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  empty: {
    padding: '32px 20px',
    textAlign: 'center',
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-lg)',
    border: '1px dashed var(--parchment)',
  },
  emptyIcon: {
    fontSize: 28,
    color: 'var(--sage)',
    display: 'block',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: 'var(--ink-light)',
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  memberCard: {
    display: 'flex',
    gap: 12,
    padding: '12px 14px',
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--ink-ghost)',
    boxShadow: 'var(--shadow-sm)',
  },
  memberAvatar: {
    width: 42,
    height: 42,
    borderRadius: '50%',
    flexShrink: 0,
    objectFit: 'cover',
    background: 'var(--forest-light)',
  },
  memberInfo: {
    flex: 1,
    minWidth: 0,
  },
  memberName: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--ink)',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  youTag: {
    fontSize: 12,
    color: 'var(--terracotta)',
    background: 'var(--terracotta-dim)',
    padding: '0 6px',
    borderRadius: 99,
  },
  memberRole: {
    fontSize: 12,
    color: 'var(--ink-light)',
    textTransform: 'capitalize',
    marginBottom: 6,
  },
  progressBar: {
    height: 4,
    borderRadius: 99,
    background: 'var(--cream-dark)',
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    background: 'var(--sage)',
    transition: 'width 0.5s ease',
  },
  memberStats: {
    fontSize: 11,
    color: 'var(--ink-light)',
  },
  inviteCard: {
    padding: '14px 16px',
    background: 'var(--forest)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 4,
  },
  inviteText: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  inviteIcon: {
    fontSize: 20,
  },
  inviteTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--cream)',
  },
  inviteSub: {
    fontSize: 11,
    color: 'var(--sage-light)',
  },
  inviteBtn: {
    padding: '6px 12px',
    background: 'var(--terracotta)',
    color: '#fff',
    borderRadius: 'var(--radius-sm)',
    fontSize: 12,
    fontWeight: 600,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
  },
};
