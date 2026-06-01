import type { Task, User } from '../types';
import { useTaskStore } from '../stores/taskStore';
import { useTaskListStore } from '../stores/taskListStore';

interface Props {
  task: Task;
  members: User[];
  onClick?: () => void;
}

const STATUS_CONFIG = {
  pending: { color: '#E8A53A', bg: 'rgba(232,165,58,0.12)', label: 'Pending', dot: '#E8A53A' },
  in_progress: { color: '#4A7FB5', bg: 'rgba(74,127,181,0.12)', label: 'In Progress', dot: '#4A7FB5' },
  completed: { color: '#5A9E6A', bg: 'rgba(90,158,106,0.12)', label: 'Done', dot: '#5A9E6A' },
  cancelled: { color: '#7A6050', bg: 'rgba(122,96,80,0.12)', label: 'Cancelled', dot: '#7A6050' },
};

const PRIORITY_CONFIG = {
  high: { color: '#E85D4A', label: '↑ High' },
  medium: { color: '#E8A53A', label: '→ Med' },
  low: { color: '#7A9B76', label: '↓ Low' },
};

export default function TaskCard({ task, members, onClick }: Props) {
  const { updateStatus } = useTaskStore();
  const { lists } = useTaskListStore();
  const assignee = members.find((m) => m.id === task.assignedTo);
  const taskList = task.listId ? lists.find((l) => l.id === task.listId) : undefined;
  const statusCfg = STATUS_CONFIG[task.status];
  const priorityCfg = PRIORITY_CONFIG[task.priority];

  const isOverdue =
    task.dueDate &&
    task.status !== 'completed' &&
    task.status !== 'cancelled' &&
    new Date(task.dueDate) < new Date();

  const formatDate = (iso?: string) => {
    if (!iso) return null;
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div style={styles.card} onClick={onClick} role="button" tabIndex={0}>
      <div style={{ ...styles.priorityStripe, background: priorityCfg.color }} />

      <div style={styles.body}>
        <div style={styles.headerRow}>
          <span style={{ ...styles.statusBadge, background: statusCfg.bg, color: statusCfg.color }}>
            <span style={{ ...styles.dot, background: statusCfg.dot }} />
            {statusCfg.label}
          </span>
          {task.isPersonal && (
            <span style={styles.personalTag} className="caveat">Personal</span>
          )}
          {taskList && (
            <span style={{ ...styles.listTag, color: taskList.color, borderColor: taskList.color + '44', background: taskList.color + '14' }}>
              {taskList.icon} {taskList.name}
            </span>
          )}
          <span style={{ ...styles.priorityLabel, color: priorityCfg.color }}>
            {priorityCfg.label}
          </span>
        </div>

        <div style={{
          ...styles.title,
          textDecoration: task.status === 'completed' ? 'line-through' : 'none',
          opacity: task.status === 'cancelled' ? 0.5 : 1,
        }}>
          {task.title}
        </div>

        {task.description && (
          <div style={styles.description}>{task.description}</div>
        )}

        <div style={styles.footer}>
          {assignee ? (
            <div style={styles.assignee}>
              <img
                src={assignee.avatarUrl ?? `https://api.dicebear.com/7.x/personas/svg?seed=${assignee.id}`}
                alt={assignee.fullName}
                style={styles.assigneeAvatar}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(assignee.fullName)}&background=4E7A4E&color=fff&size=32`;
                }}
              />
              <span style={styles.assigneeName}>{assignee.fullName.split(' ')[0]}</span>
            </div>
          ) : (
            <span style={styles.unassigned}>Unassigned</span>
          )}

          {task.dueDate && (
            <span style={{ ...styles.dueDate, color: isOverdue ? '#E85D4A' : 'var(--ink-light)' }}>
              {isOverdue ? '⚠ ' : '◷ '}
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>

        {task.status !== 'cancelled' && (
          <div style={styles.quickActions} onClick={(e) => e.stopPropagation()}>
            {task.status !== 'completed' && (
              <button style={styles.doneBtn} onClick={() => updateStatus(task.id, 'completed')}>
                ✓ Mark done
              </button>
            )}
            {task.status === 'completed' && (
              <button
                style={{ ...styles.doneBtn, background: 'rgba(90,158,106,0.15)', color: '#5A9E6A' }}
                onClick={() => updateStatus(task.id, 'pending')}
              >
                ↺ Reopen
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--ink-ghost)',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'transform var(--transition), box-shadow var(--transition)',
    display: 'flex',
    position: 'relative',
  },
  priorityStripe: {
    width: 4,
    flexShrink: 0,
    borderRadius: '4px 0 0 4px',
  },
  body: {
    flex: 1,
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    minWidth: 0,
  },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '2px 9px',
    borderRadius: 99,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.3px',
    textTransform: 'uppercase',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    flexShrink: 0,
  },
  personalTag: {
    fontSize: 11,
    color: 'var(--sage)',
    background: 'rgba(122,155,118,0.12)',
    padding: '2px 8px',
    borderRadius: 99,
  },
  listTag: {
    fontSize: 11,
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: 99,
    border: '1px solid',
    whiteSpace: 'nowrap' as const,
  },
  priorityLabel: {
    fontSize: 11,
    fontWeight: 600,
    marginLeft: 'auto',
    letterSpacing: '0.3px',
  },
  title: {
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--ink)',
    lineHeight: 1.3,
  },
  description: {
    fontSize: 13,
    color: 'var(--ink-light)',
    lineHeight: 1.5,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  assignee: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  assigneeAvatar: {
    width: 22,
    height: 22,
    borderRadius: '50%',
    objectFit: 'cover',
    background: 'var(--forest-light)',
  },
  assigneeName: {
    fontSize: 12,
    color: 'var(--ink-mid)',
    fontWeight: 500,
  },
  unassigned: {
    fontSize: 12,
    color: 'var(--ink-light)',
    fontStyle: 'italic',
  },
  dueDate: {
    fontSize: 12,
    fontWeight: 500,
  },
  quickActions: {
    display: 'flex',
    gap: 6,
    marginTop: 2,
  },
  doneBtn: {
    padding: '4px 12px',
    borderRadius: 99,
    fontSize: 12,
    fontWeight: 600,
    background: 'rgba(90,158,106,0.10)',
    color: '#5A9E6A',
    border: '1px solid rgba(90,158,106,0.25)',
    cursor: 'pointer',
    transition: 'all var(--transition)',
  },
};
