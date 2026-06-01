import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import type { UserRole } from '../types';

const ROLES: { value: UserRole; label: string; desc: string; icon: string }[] = [
  { value: 'admin', label: 'Admin', desc: 'Manage the family space', icon: '★' },
  { value: 'parent', label: 'Parent', desc: 'Oversee tasks & members', icon: '♦' },
  { value: 'child', label: 'Child', desc: 'View & complete my tasks', icon: '◉' },
];

export default function CompleteProfilePage() {
  const { user, updateProfile, completeProfile } = useAuthStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [role, setRole] = useState<UserRole>('parent');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!fullName.trim()) {
      setError('Please enter your name');
      return;
    }
    updateProfile({ fullName: fullName.trim(), role });
    completeProfile();
    navigate('/dashboard');
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="scale-in">
        <div style={styles.header}>
          <div style={styles.iconRing}>👋</div>
          <h2 style={styles.title}>Complete your profile</h2>
          <p style={styles.sub}>Just a few details to get you started</p>
        </div>

        <div style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Your full name</label>
            <input
              style={{ ...styles.input, borderColor: error ? '#E85D4A' : undefined }}
              value={fullName}
              onChange={(e) => { setFullName(e.target.value); setError(''); }}
              placeholder="e.g. Sarah Smith"
              autoFocus
            />
            {error && <p style={styles.error}>{error}</p>}
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Your role in the family</label>
            <div style={styles.roleGrid}>
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  style={{
                    ...styles.roleCard,
                    ...(role === r.value ? styles.roleCardActive : {}),
                  }}
                  onClick={() => setRole(r.value)}
                >
                  <span style={styles.roleIcon}>{r.icon}</span>
                  <span style={styles.roleLabel}>{r.label}</span>
                  <span style={styles.roleDesc}>{r.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button style={styles.submitBtn} onClick={handleSubmit}>
          Continue →
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--cream)',
    padding: 24,
  },
  card: {
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-xl)',
    padding: '40px 40px 32px',
    width: '100%',
    maxWidth: 480,
    border: '1px solid var(--ink-ghost)',
  },
  header: {
    textAlign: 'center',
    marginBottom: 32,
  },
  iconRing: {
    fontSize: 40,
    marginBottom: 16,
    display: 'block',
  },
  title: {
    fontSize: 26,
    fontFamily: "'Playfair Display', serif",
    marginBottom: 8,
  },
  sub: {
    fontSize: 14,
    color: 'var(--ink-light)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
    marginBottom: 28,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--ink-mid)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '11px 14px',
    borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--parchment)',
    background: 'var(--cream)',
    fontSize: 15,
    color: 'var(--ink)',
  },
  error: {
    fontSize: 12,
    color: '#E85D4A',
    marginTop: 2,
  },
  roleGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 10,
  },
  roleCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    padding: '16px 12px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--cream)',
    border: '1.5px solid var(--parchment)',
    cursor: 'pointer',
    transition: 'all var(--transition)',
    textAlign: 'center',
  },
  roleCardActive: {
    background: 'var(--terracotta-dim)',
    borderColor: 'var(--terracotta)',
    boxShadow: '0 0 0 3px rgba(196,98,45,0.10)',
  },
  roleIcon: {
    fontSize: 22,
    color: 'var(--terracotta)',
  },
  roleLabel: {
    fontSize: 13,
    fontWeight: 700,
    color: 'var(--ink)',
  },
  roleDesc: {
    fontSize: 11,
    color: 'var(--ink-light)',
    lineHeight: 1.3,
  },
  submitBtn: {
    width: '100%',
    padding: '13px 20px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--terracotta)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
    transition: 'all var(--transition)',
  },
};
