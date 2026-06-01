import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useFamilyStore } from '../stores/familyStore';
import { MOCK_FAMILIES } from '../data/mockData';

export default function JoinFamilyPage() {
  const { user, isAuthenticated } = useAuthStore();
  const { joinFamily } = useFamilyStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [code, setCode] = useState(searchParams.get('code') ?? '');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<{ name: string; memberCount: number } | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const paramCode = searchParams.get('code');
    if (paramCode) {
      setCode(paramCode.toUpperCase());
      lookupFamily(paramCode);
    }
  }, []);

  const lookupFamily = (c: string) => {
    const fam = MOCK_FAMILIES.find((f) => f.inviteCode.toUpperCase() === c.toUpperCase());
    if (fam) {
      setPreview({ name: fam.name, memberCount: fam.members.length });
      setError('');
    } else {
      setPreview(null);
      if (c.length === 6) setError('No family found with this code.');
    }
  };

  const handleCodeChange = (val: string) => {
    const upper = val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    setCode(upper);
    setError('');
    setPreview(null);
    if (upper.length === 6) lookupFamily(upper);
  };

  const handleJoin = () => {
    if (!isAuthenticated) {
      navigate(`/login?code=${code}`);
      return;
    }
    if (!user) return;
    const ok = joinFamily(code, user.id);
    if (ok) {
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 1800);
    } else {
      setError('Invalid invite code. Please check and try again.');
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="scale-in">
        <div style={styles.header}>
          <div style={styles.headerIcon}>🏡</div>
          <h2 style={styles.title}>Join a Family</h2>
          <p style={styles.sub}>Enter your invite code to join an existing family workspace</p>
        </div>

        {success ? (
          <div style={styles.successState}>
            <span style={styles.successIcon}>✓</span>
            <h3 style={styles.successTitle} className="playfair">You're in!</h3>
            <p style={styles.successText}>Redirecting to your family dashboard...</p>
          </div>
        ) : (
          <>
            <div style={styles.codeInputWrap}>
              <label style={styles.label}>Invite Code</label>
              <input
                style={{
                  ...styles.codeInput,
                  borderColor: error ? '#E85D4A' : preview ? 'var(--sage)' : undefined,
                }}
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                placeholder="e.g. SMT7X2"
                maxLength={6}
                autoFocus
              />
              <p style={styles.codeHint}>6-character code · case-insensitive</p>
              {error && <p style={styles.error}>{error}</p>}
            </div>

            {/* Preview */}
            {preview && (
              <div style={styles.preview} className="fade-in">
                <span style={styles.previewCheck}>✓</span>
                <div>
                  <div style={styles.previewTitle}>
                    You are joining: <strong>{preview.name}</strong>
                  </div>
                  <div style={styles.previewSub}>{preview.memberCount} member{preview.memberCount !== 1 ? 's' : ''} already in this family</div>
                </div>
              </div>
            )}

            <button
              style={{
                ...styles.joinBtn,
                opacity: code.length < 6 ? 0.5 : 1,
              }}
              disabled={code.length < 6}
              onClick={handleJoin}
            >
              {isAuthenticated ? 'Join Family →' : 'Sign in to Join →'}
            </button>

            <div style={styles.divider}>
              <div style={styles.divLine} />
              <span style={styles.divText}>or</span>
              <div style={styles.divLine} />
            </div>

            <button
              style={styles.createBtn}
              onClick={() => navigate('/dashboard')}
            >
              Create a new family instead
            </button>
          </>
        )}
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
    padding: '40px',
    width: '100%',
    maxWidth: 440,
    border: '1px solid var(--ink-ghost)',
    boxShadow: 'var(--shadow-xl)',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  header: {
    textAlign: 'center',
  },
  headerIcon: {
    fontSize: 44,
    marginBottom: 14,
    display: 'block',
  },
  title: {
    fontSize: 28,
    fontFamily: "'Playfair Display', serif",
    marginBottom: 8,
  },
  sub: {
    fontSize: 14,
    color: 'var(--ink-light)',
    lineHeight: 1.5,
  },
  codeInputWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--ink-mid)',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
  },
  codeInput: {
    padding: '14px 18px',
    borderRadius: 'var(--radius-md)',
    border: '2px solid var(--parchment)',
    background: 'var(--cream)',
    fontSize: 28,
    fontFamily: "'Playfair Display', serif",
    fontWeight: 700,
    letterSpacing: '10px',
    color: 'var(--forest)',
    textAlign: 'center',
    textTransform: 'uppercase',
    transition: 'border-color var(--transition)',
  },
  codeHint: {
    fontSize: 12,
    color: 'var(--ink-light)',
  },
  error: {
    fontSize: 13,
    color: '#E85D4A',
    fontWeight: 500,
  },
  preview: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    background: 'rgba(90,158,106,0.08)',
    border: '1.5px solid rgba(90,158,106,0.25)',
    borderRadius: 'var(--radius-md)',
    padding: '14px 16px',
  },
  previewCheck: {
    color: '#5A9E6A',
    fontSize: 18,
    fontWeight: 700,
    flexShrink: 0,
  },
  previewTitle: {
    fontSize: 14,
    color: 'var(--ink)',
    marginBottom: 3,
  },
  previewSub: {
    fontSize: 12,
    color: 'var(--ink-light)',
  },
  joinBtn: {
    width: '100%',
    padding: '14px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--terracotta)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    transition: 'all var(--transition)',
    boxShadow: 'var(--shadow-md)',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  divLine: {
    flex: 1,
    height: 1,
    background: 'var(--parchment)',
  },
  divText: {
    fontSize: 12,
    color: 'var(--ink-light)',
  },
  createBtn: {
    width: '100%',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
    background: 'transparent',
    color: 'var(--ink-mid)',
    border: '1.5px solid var(--parchment)',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all var(--transition)',
  },
  successState: {
    textAlign: 'center',
    padding: '20px 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: '50%',
    background: 'rgba(90,158,106,0.15)',
    color: '#5A9E6A',
    fontSize: 28,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 24,
    color: 'var(--ink)',
  },
  successText: {
    fontSize: 14,
    color: 'var(--ink-light)',
  },
};
