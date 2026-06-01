import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { MOCK_USERS } from '../data/mockData';

export default function LoginPage() {
  const { mockLogin, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleMockGoogle = (userId: string) => {
    mockLogin(userId);
    const code = searchParams.get('code');
    if (code) {
      navigate(`/join?code=${code}`);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div style={styles.page}>
      {/* Background texture */}
      <div style={styles.bgPattern} />

      <div style={styles.container} className="fade-in">
        {/* Left: branding panel */}
        <div style={styles.brandPanel}>
          <div style={styles.brandLogo}>⌂</div>
          <h1 style={styles.brandTitle}>FamilyHub</h1>
          <p style={styles.brandTagline} className="caveat">
            One home, one team
          </p>
          <div style={styles.features}>
            {[
              ['✓', 'Shared family task board'],
              ['✓', 'Assign chores & goals to members'],
              ['✓', 'Real-time updates for everyone'],
              ['✓', 'Invite with a simple code'],
            ].map(([icon, text]) => (
              <div key={text} style={styles.featureRow}>
                <span style={styles.featureIcon}>{icon}</span>
                <span style={styles.featureText}>{text}</span>
              </div>
            ))}
          </div>
          <div style={styles.brandDecoLine} />
          <p style={styles.brandQuote} className="caveat">
            "A family that plans together, stays together"
          </p>
        </div>

        {/* Right: login form */}
        <div style={styles.formPanel}>
          <div style={styles.formCard}>
            <h2 style={styles.formTitle}>Welcome back</h2>
            <p style={styles.formSub}>Sign in to your family workspace</p>

            {/* Mock Google Button */}
            <button
              style={styles.googleBtn}
              onClick={() => handleMockGoogle('user-1')}
            >
              <GoogleIcon />
              <span>Continue with Google</span>
            </button>

            <div style={styles.divider}>
              <div style={styles.dividerLine} />
              <span style={styles.dividerText}>or sign in as</span>
              <div style={styles.dividerLine} />
            </div>

            {/* Mock user switcher */}
            <div style={styles.mockUsers}>
              {MOCK_USERS.slice(0, 3).map((u) => (
                <button
                  key={u.id}
                  style={styles.mockUserBtn}
                  onClick={() => handleMockGoogle(u.id)}
                >
                  <img
                    src={u.avatarUrl ?? `https://api.dicebear.com/7.x/personas/svg?seed=${u.id}`}
                    alt={u.fullName}
                    style={styles.mockAvatar}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(u.fullName)}&background=4E7A4E&color=fff&size=40`;
                    }}
                  />
                  <div style={styles.mockUserInfo}>
                    <span style={styles.mockUserName}>{u.fullName}</span>
                    <span style={styles.mockUserRole} className="caveat">{u.role} · Our Family</span>
                  </div>
                  <span style={styles.mockArrow}>→</span>
                </button>
              ))}
            </div>

            <p style={styles.disclaimer}>
              <span style={styles.mockBadge}>MOCK MODE</span>
              No real authentication. Select any user above to explore.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    width: '100%',
    background: 'var(--cream)',
    display: 'flex',
    alignItems: 'stretch',
    position: 'relative',
    overflow: 'hidden',
  },
  bgPattern: {
    position: 'absolute',
    inset: 0,
    backgroundImage: `radial-gradient(circle at 20% 80%, rgba(196,98,45,0.06) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(78,122,78,0.06) 0%, transparent 50%),
      radial-gradient(circle at 50% 50%, rgba(232,165,58,0.04) 0%, transparent 70%)`,
    pointerEvents: 'none',
  },
  container: {
    display: 'flex',
    width: '100%',
    minHeight: '100vh',
  },
  brandPanel: {
    flex: '0 0 420px',
    background: 'var(--forest)',
    padding: '60px 48px',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
  },
  brandLogo: {
    fontSize: 48,
    marginBottom: 16,
    filter: 'drop-shadow(0 2px 8px rgba(196,98,45,0.5))',
  },
  brandTitle: {
    fontSize: 42,
    fontFamily: "'Playfair Display', serif",
    color: 'var(--cream)',
    fontWeight: 700,
    marginBottom: 8,
    lineHeight: 1.1,
  },
  brandTagline: {
    fontSize: 22,
    color: 'var(--amber-light)',
    marginBottom: 40,
  },
  features: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  featureRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    color: 'var(--sage-light)',
    fontSize: 14,
    fontWeight: 700,
    width: 20,
    flexShrink: 0,
  },
  featureText: {
    color: 'rgba(251,247,240,0.70)',
    fontSize: 14,
    fontWeight: 400,
  },
  brandDecoLine: {
    height: 1,
    background: 'rgba(255,255,255,0.10)',
    margin: '40px 0 24px',
  },
  brandQuote: {
    color: 'rgba(251,247,240,0.4)',
    fontSize: 17,
    fontStyle: 'italic',
    lineHeight: 1.5,
  },
  formPanel: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 24px',
  },
  formCard: {
    width: '100%',
    maxWidth: 400,
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  formTitle: {
    fontSize: 32,
    fontFamily: "'Playfair Display', serif",
    color: 'var(--ink)',
    marginBottom: 6,
  },
  formSub: {
    fontSize: 15,
    color: 'var(--ink-light)',
    marginBottom: 28,
  },
  googleBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
    padding: '13px 20px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--surface-raised)',
    border: '1.5px solid var(--parchment)',
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--ink)',
    cursor: 'pointer',
    boxShadow: 'var(--shadow-sm)',
    transition: 'all var(--transition)',
    marginBottom: 24,
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: 'var(--parchment)',
  },
  dividerText: {
    fontSize: 12,
    color: 'var(--ink-light)',
    whiteSpace: 'nowrap',
    fontWeight: 500,
  },
  mockUsers: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    marginBottom: 20,
  },
  mockUserBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--surface-raised)',
    border: '1.5px solid var(--parchment)',
    cursor: 'pointer',
    transition: 'all var(--transition)',
    textAlign: 'left',
    boxShadow: 'var(--shadow-sm)',
  },
  mockAvatar: {
    width: 40,
    height: 40,
    borderRadius: '50%',
    flexShrink: 0,
    objectFit: 'cover',
    background: 'var(--forest-light)',
  },
  mockUserInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  mockUserName: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--ink)',
  },
  mockUserRole: {
    fontSize: 13,
    color: 'var(--ink-light)',
    textTransform: 'capitalize',
  },
  mockArrow: {
    color: 'var(--ink-light)',
    fontSize: 16,
  },
  disclaimer: {
    fontSize: 12,
    color: 'var(--ink-light)',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  mockBadge: {
    background: 'var(--terracotta-dim)',
    color: 'var(--terracotta)',
    padding: '2px 7px',
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.5px',
  },
};
