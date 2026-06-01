import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useFamilyStore } from '../stores/familyStore';

const NAV = [
  { to: '/dashboard', icon: '⌂', label: 'Dashboard' },
  { to: '/tasks',     icon: '✓', label: 'Tasks' },
  { to: '/spending',  icon: '₹', label: 'Spending' },
  { to: '/family',    icon: '♦', label: 'Family' },
  { to: '/profile',   icon: '◉', label: 'Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { family } = useFamilyStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside style={styles.sidebar}>
      {/* Logo area */}
      <div style={styles.brand}>
        <div style={styles.brandIcon}>
          <span style={{ fontSize: 22 }}>⌂</span>
        </div>
        <div>
          <div style={styles.brandName}>FamilyHub</div>
          <div style={styles.brandSub} className="caveat">
            {family?.name ?? 'Your Family'}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div style={styles.divider} />

      {/* Nav */}
      <nav style={styles.nav}>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              ...styles.navItem,
              ...(isActive ? styles.navItemActive : {}),
            })}
          >
            <span style={styles.navIcon}>{item.icon}</span>
            <span style={styles.navLabel}>{item.label}</span>
            {/* Active indicator */}
          </NavLink>
        ))}
      </nav>

      <div style={{ flex: 1 }} />

      {/* User section */}
      <div style={styles.userSection}>
        <div style={styles.divider} />
        <div style={styles.userCard}>
          <img
            src={user?.avatarUrl ?? `https://api.dicebear.com/7.x/personas/svg?seed=${user?.id}`}
            alt={user?.fullName}
            style={styles.avatar}
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName ?? 'U')}&background=4E7A4E&color=fff`;
            }}
          />
          <div style={styles.userInfo}>
            <div style={styles.userName}>{user?.fullName}</div>
            <div style={styles.userRole} className="caveat">{user?.role}</div>
          </div>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          <span>↩</span> Sign out
        </button>
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: 240,
    minWidth: 240,
    height: '100vh',
    background: 'var(--forest)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    position: 'sticky',
    top: 0,
    overflowY: 'auto',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '4px 8px 12px',
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: 'var(--terracotta)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    flexShrink: 0,
  },
  brandName: {
    fontSize: 17,
    fontWeight: 600,
    color: 'var(--cream)',
    fontFamily: "'Playfair Display', serif",
    letterSpacing: '0.3px',
  },
  brandSub: {
    fontSize: 13,
    color: 'var(--sage-light)',
    marginTop: 1,
  },
  divider: {
    height: 1,
    background: 'rgba(255,255,255,0.08)',
    margin: '8px 0',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    marginTop: 8,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    color: 'rgba(251,247,240,0.55)',
    fontSize: 14,
    fontWeight: 500,
    transition: 'all var(--transition)',
    textDecoration: 'none',
  },
  navItemActive: {
    background: 'rgba(196,98,45,0.20)',
    color: 'var(--amber-light)',
    boxShadow: 'inset 0 0 0 1px rgba(196,98,45,0.3)',
  },
  navIcon: {
    fontSize: 16,
    width: 20,
    textAlign: 'center',
    flexShrink: 0,
  },
  navLabel: {
    letterSpacing: '0.2px',
  },
  userSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 8px',
    borderRadius: 'var(--radius-md)',
    background: 'rgba(255,255,255,0.05)',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    flexShrink: 0,
    border: '2px solid rgba(255,255,255,0.15)',
    objectFit: 'cover',
    background: 'var(--forest-light)',
  },
  userInfo: {
    minWidth: 0,
    flex: 1,
  },
  userName: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--cream)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  userRole: {
    fontSize: 12,
    color: 'var(--sage-light)',
    textTransform: 'capitalize',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 14px',
    borderRadius: 'var(--radius-sm)',
    background: 'transparent',
    color: 'rgba(251,247,240,0.4)',
    fontSize: 13,
    fontWeight: 400,
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'all var(--transition)',
  },
};
