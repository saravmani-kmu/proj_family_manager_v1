import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useTaskStore } from '../stores/taskStore';
import { useFamilyStore } from '../stores/familyStore';
import type { UserRole } from '../types';

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore();
  const { tasks } = useTaskStore();
  const { family } = useFamilyStore();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [role, setRole] = useState<UserRole>(user?.role ?? 'parent');
  const [saved, setSaved] = useState(false);

  const myTasks = tasks.filter((t) => t.assignedTo === user?.id);
  const completed = myTasks.filter((t) => t.status === 'completed').length;
  const pending = myTasks.filter((t) => t.status === 'pending').length;
  const inProgress = myTasks.filter((t) => t.status === 'in_progress').length;

  const handleSave = () => {
    updateProfile({ fullName: fullName.trim(), role });
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <h1 style={styles.title}>Profile</h1>
      </div>

      <div style={styles.layout}>
        {/* Profile card */}
        <div style={styles.profileCard} className="fade-in">
          <div style={styles.avatarSection}>
            <div style={styles.avatarWrap}>
              <img
                src={user?.avatarUrl ?? `https://api.dicebear.com/7.x/personas/svg?seed=${user?.id}`}
                alt={user?.fullName}
                style={styles.avatar}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName ?? 'U')}&background=4E7A4E&color=fff&size=120`;
                }}
              />
            </div>
            {!editing ? (
              <>
                <h2 style={styles.profileName}>{user?.fullName}</h2>
                <p style={styles.profileEmail}>{user?.email}</p>
                <span style={styles.rolePill} className="caveat">{user?.role}</span>
                <div style={styles.familyBadge}>
                  <span style={styles.familyBadgeIcon}>⌂</span>
                  <span style={styles.familyBadgeName}>{family?.name ?? 'No family'}</span>
                </div>
                <button style={styles.editBtn} onClick={() => setEditing(true)}>
                  Edit Profile
                </button>
              </>
            ) : (
              <div style={styles.editForm}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name</label>
                  <input
                    style={styles.input}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoFocus
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Role</label>
                  <select
                    style={styles.input}
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value="admin">Admin</option>
                    <option value="parent">Parent</option>
                    <option value="child">Child</option>
                  </select>
                </div>
                <div style={styles.editActions}>
                  <button style={styles.cancelBtn} onClick={() => setEditing(false)}>Cancel</button>
                  <button style={styles.saveBtn} onClick={handleSave}>Save</button>
                </div>
              </div>
            )}
            {saved && (
              <div style={styles.savedToast}>✓ Profile updated</div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div style={styles.statsSection}>
          <h3 style={styles.sectionTitle}>My Task Summary</h3>
          <div style={styles.statsGrid} className="fade-in">
            {[
              { label: 'Total', value: myTasks.length, color: 'var(--ink)', bg: 'var(--cream-dark)' },
              { label: 'Completed', value: completed, color: '#5A9E6A', bg: 'rgba(90,158,106,0.10)' },
              { label: 'In Progress', value: inProgress, color: '#4A7FB5', bg: 'rgba(74,127,181,0.10)' },
              { label: 'Pending', value: pending, color: '#C48A20', bg: 'rgba(232,165,58,0.10)' },
            ].map((s, i) => (
              <div
                key={s.label}
                style={{ ...styles.statCard, background: s.bg }}
                className={`fade-in delay-${i + 1}`}
              >
                <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
                <div style={styles.statLabel}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Recent tasks */}
          <h3 style={{ ...styles.sectionTitle, marginTop: 28 }}>Recent Activity</h3>
          <div style={styles.activityList}>
            {myTasks.slice(0, 5).map((t, i) => (
              <div key={t.id} style={styles.activityItem} className={`fade-in delay-${i + 1}`}>
                <div
                  style={{
                    ...styles.activityDot,
                    background:
                      t.status === 'completed' ? '#5A9E6A'
                      : t.status === 'in_progress' ? '#4A7FB5'
                      : 'var(--amber)',
                  }}
                />
                <div style={styles.activityInfo}>
                  <span style={styles.activityTitle}>{t.title}</span>
                  <span style={styles.activityStatus}>{t.status.replace('_', ' ')}</span>
                </div>
                {t.dueDate && (
                  <span style={styles.activityDate}>
                    {new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                )}
              </div>
            ))}
            {myTasks.length === 0 && (
              <p style={{ color: 'var(--ink-light)', fontSize: 14 }}>No tasks assigned yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '32px 36px 48px',
    maxWidth: 1000,
    margin: '0 auto',
    width: '100%',
  },
  pageHeader: {
    marginBottom: 28,
  },
  title: {
    fontSize: 36,
    fontFamily: "'Playfair Display', serif",
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '300px 1fr',
    gap: 28,
    alignItems: 'start',
  },
  profileCard: {
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-xl)',
    padding: '32px 24px',
    border: '1px solid var(--ink-ghost)',
    boxShadow: 'var(--shadow-md)',
  },
  avatarSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
    textAlign: 'center',
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 8,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: '50%',
    objectFit: 'cover',
    background: 'var(--forest-light)',
    border: '4px solid var(--cream-dark)',
    boxShadow: 'var(--shadow-md)',
  },
  profileName: {
    fontSize: 22,
    fontFamily: "'Playfair Display', serif",
    color: 'var(--ink)',
  },
  profileEmail: {
    fontSize: 13,
    color: 'var(--ink-light)',
  },
  rolePill: {
    fontSize: 14,
    color: 'var(--forest-accent)',
    background: 'rgba(78,122,78,0.12)',
    padding: '3px 12px',
    borderRadius: 99,
    textTransform: 'capitalize',
  },
  familyBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    background: 'var(--forest)',
    color: 'var(--cream)',
    padding: '6px 14px',
    borderRadius: 'var(--radius-sm)',
    marginTop: 4,
  },
  familyBadgeIcon: {
    fontSize: 14,
  },
  familyBadgeName: {
    fontSize: 13,
    fontWeight: 500,
  },
  editBtn: {
    marginTop: 8,
    padding: '9px 24px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--cream-dark)',
    color: 'var(--ink-mid)',
    border: '1.5px solid var(--parchment)',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  editForm: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    marginTop: 8,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
    textAlign: 'left',
  },
  label: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--ink-mid)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '9px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--parchment)',
    background: 'var(--cream)',
    fontSize: 14,
    color: 'var(--ink)',
  },
  editActions: {
    display: 'flex',
    gap: 8,
  },
  cancelBtn: {
    flex: 1,
    padding: '9px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--cream-dark)',
    color: 'var(--ink-mid)',
    border: '1.5px solid var(--parchment)',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  saveBtn: {
    flex: 1,
    padding: '9px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--terracotta)',
    color: '#fff',
    border: 'none',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  savedToast: {
    background: 'rgba(90,158,106,0.15)',
    color: '#5A9E6A',
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 13,
    fontWeight: 600,
    animation: 'fadeIn 0.3s ease',
  },
  statsSection: {
    display: 'flex',
    flexDirection: 'column',
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: "'Playfair Display', serif",
    marginBottom: 14,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 12,
  },
  statCard: {
    padding: '18px 16px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--ink-ghost)',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  statValue: {
    fontSize: 28,
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    lineHeight: 1,
  },
  statLabel: {
    fontSize: 11,
    color: 'var(--ink-light)',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    fontWeight: 600,
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  activityItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--surface-raised)',
    border: '1px solid var(--ink-ghost)',
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    flexShrink: 0,
  },
  activityInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--ink)',
  },
  activityStatus: {
    fontSize: 11,
    color: 'var(--ink-light)',
    textTransform: 'capitalize',
  },
  activityDate: {
    fontSize: 12,
    color: 'var(--ink-light)',
    whiteSpace: 'nowrap',
  },
};
