import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useFamilyStore } from '../stores/familyStore';
import { useTaskStore } from '../stores/taskStore';
import { buildInviteLink } from '../data/mockData';

type Tab = 'members' | 'invite';

export default function FamilyPage() {
  const { user } = useAuthStore();
  const { family, members, inviteCode, loadFamily, regenerateInviteCode } = useFamilyStore();
  const { tasks, loadTasks } = useTaskStore();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>((searchParams.get('tab') as Tab) ?? 'members');
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);

  useEffect(() => {
    if (user?.familyId) {
      loadFamily(user.familyId);
      loadTasks(user.familyId);
    }
  }, [user?.familyId]);

  const inviteLink = buildInviteLink(inviteCode);

  const copy = async (text: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.title}>{family?.name ?? 'My Family'}</h1>
          <p style={styles.sub}>{members.length} members · created {family ? new Date(family.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : ''}</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div style={styles.tabBar}>
        <button
          style={{ ...styles.tabBtn, ...(tab === 'members' ? styles.tabBtnActive : {}) }}
          onClick={() => setTab('members')}
        >
          ♦ Members
        </button>
        <button
          style={{ ...styles.tabBtn, ...(tab === 'invite' ? styles.tabBtnActive : {}) }}
          onClick={() => setTab('invite')}
        >
          📨 Invite & Share
        </button>
      </div>

      {tab === 'members' && (
        <div style={styles.membersGrid} className="fade-in">
          {members.map((m, i) => {
            const memberTasks = tasks.filter((t) => t.assignedTo === m.id);
            const done = memberTasks.filter((t) => t.status === 'completed').length;
            const pending = memberTasks.filter((t) => t.status === 'pending').length;
            const inProgress = memberTasks.filter((t) => t.status === 'in_progress').length;
            const pct = memberTasks.length > 0 ? Math.round((done / memberTasks.length) * 100) : 0;

            return (
              <div key={m.id} style={styles.memberCard} className={`fade-in delay-${i + 1}`}>
                <div style={styles.memberCardTop}>
                  <img
                    src={m.avatarUrl ?? `https://api.dicebear.com/7.x/personas/svg?seed=${m.id}`}
                    alt={m.fullName}
                    style={styles.memberAvatar}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(m.fullName)}&background=4E7A4E&color=fff&size=80`;
                    }}
                  />
                  <div style={styles.memberDetails}>
                    <div style={styles.memberNameRow}>
                      <span style={styles.memberName}>{m.fullName}</span>
                      {m.id === user?.id && (
                        <span style={styles.youTag} className="caveat">you</span>
                      )}
                      {m.id === family?.createdBy && (
                        <span style={styles.adminTag}>Admin</span>
                      )}
                    </div>
                    <div style={styles.memberEmail}>{m.email}</div>
                    <div style={styles.memberRolePill} className="caveat">{m.role}</div>
                  </div>
                </div>

                <div style={styles.memberStats}>
                  <div style={styles.progressBar}>
                    <div style={{ ...styles.progressFill, width: `${pct}%` }} />
                  </div>
                  <div style={styles.statsRow}>
                    <span style={{ ...styles.statChip, background: 'rgba(232,165,58,0.12)', color: '#C48A20' }}>
                      ◷ {pending} pending
                    </span>
                    <span style={{ ...styles.statChip, background: 'rgba(74,127,181,0.12)', color: '#4A7FB5' }}>
                      ⟳ {inProgress} active
                    </span>
                    <span style={{ ...styles.statChip, background: 'rgba(90,158,106,0.12)', color: '#5A9E6A' }}>
                      ✓ {done} done
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'invite' && (
        <div style={styles.invitePanel} className="fade-in">
          <div style={styles.inviteCard}>
            <div style={styles.inviteHeader}>
              <span style={styles.inviteEmoji}>🏡</span>
              <div>
                <h2 style={styles.inviteTitle}>Invite to {family?.name}</h2>
                <p style={styles.inviteSub}>
                  Share the code or link below. Anyone who uses it can join your family workspace.
                </p>
              </div>
            </div>

            <div style={styles.codeSection}>
              <label style={styles.codeLabel}>Family Invite Code</label>
              <div style={styles.codeDisplay}>
                <span style={styles.codeText} className="playfair">{inviteCode}</span>
                <button
                  style={{ ...styles.copyBtn, background: copied === 'code' ? 'rgba(90,158,106,0.15)' : 'var(--terracotta-dim)', color: copied === 'code' ? '#5A9E6A' : 'var(--terracotta)' }}
                  onClick={() => copy(inviteCode, 'code')}
                >
                  {copied === 'code' ? '✓ Copied!' : 'Copy code'}
                </button>
              </div>
              <p style={styles.codeHint}>Case-insensitive · Never expires</p>
            </div>

            <div style={styles.orDivider}>
              <div style={styles.orLine} />
              <span style={styles.orText}>or share the link</span>
              <div style={styles.orLine} />
            </div>

            <div style={styles.linkSection}>
              <label style={styles.codeLabel}>Shareable Invite Link</label>
              <div style={styles.linkRow}>
                <div style={styles.linkBox}>
                  <span style={styles.linkText}>{inviteLink}</span>
                </div>
                <button
                  style={{ ...styles.copyBtn, background: copied === 'link' ? 'rgba(90,158,106,0.15)' : 'var(--forest)', color: copied === 'link' ? '#5A9E6A' : 'var(--cream)' }}
                  onClick={() => copy(inviteLink, 'link')}
                >
                  {copied === 'link' ? '✓ Copied!' : 'Copy link'}
                </button>
              </div>
              <p style={styles.codeHint}>Opens join page with code pre-filled. Works in WhatsApp, email, etc.</p>
            </div>

            <div style={styles.regenerateRow}>
              <button style={styles.regenBtn} onClick={regenerateInviteCode}>
                ↺ Generate new code
              </button>
              <p style={styles.regenNote}>This will invalidate the current code and link.</p>
            </div>
          </div>

          <div style={styles.howItWorks}>
            <h3 style={styles.howTitle}>How it works</h3>
            <div style={styles.steps}>
              {[
                { n: '1', text: 'Share the code or link with a family member' },
                { n: '2', text: 'They click the link or enter the code on the join page' },
                { n: '3', text: "They sign in with Google and they're instantly added" },
              ].map((step) => (
                <div key={step.n} style={styles.step}>
                  <div style={styles.stepNum}>{step.n}</div>
                  <p style={styles.stepText}>{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: '32px 36px 48px',
    maxWidth: 1100,
    margin: '0 auto',
    width: '100%',
  },
  pageHeader: {
    marginBottom: 24,
  },
  title: {
    fontSize: 36,
    fontFamily: "'Playfair Display', serif",
    marginBottom: 6,
  },
  sub: {
    fontSize: 14,
    color: 'var(--ink-light)',
  },
  tabBar: {
    display: 'flex',
    gap: 6,
    background: 'var(--surface-raised)',
    padding: 4,
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--ink-ghost)',
    width: 'fit-content',
    marginBottom: 28,
  },
  tabBtn: {
    padding: '8px 18px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--ink-light)',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    transition: 'all var(--transition)',
  },
  tabBtnActive: {
    background: 'var(--forest)',
    color: 'var(--cream)',
    boxShadow: 'var(--shadow-sm)',
  },
  membersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
    gap: 16,
  },
  memberCard: {
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px 22px',
    border: '1px solid var(--ink-ghost)',
    boxShadow: 'var(--shadow-sm)',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  memberCardTop: {
    display: 'flex',
    gap: 14,
  },
  memberAvatar: {
    width: 60,
    height: 60,
    borderRadius: '50%',
    flexShrink: 0,
    objectFit: 'cover',
    background: 'var(--forest-light)',
    border: '3px solid var(--cream-dark)',
  },
  memberDetails: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  memberNameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  memberName: {
    fontSize: 16,
    fontWeight: 700,
    color: 'var(--ink)',
    fontFamily: "'Playfair Display', serif",
  },
  youTag: {
    fontSize: 12,
    color: 'var(--terracotta)',
    background: 'var(--terracotta-dim)',
    padding: '1px 7px',
    borderRadius: 99,
  },
  adminTag: {
    fontSize: 10,
    fontWeight: 700,
    color: 'var(--amber)',
    background: 'rgba(232,165,58,0.15)',
    padding: '2px 7px',
    borderRadius: 99,
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
  },
  memberEmail: {
    fontSize: 12,
    color: 'var(--ink-light)',
  },
  memberRolePill: {
    fontSize: 13,
    color: 'var(--forest-accent)',
    textTransform: 'capitalize',
    display: 'inline-block',
    width: 'fit-content',
  },
  memberStats: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  progressBar: {
    height: 5,
    borderRadius: 99,
    background: 'var(--cream-dark)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    background: 'var(--sage)',
    transition: 'width 0.6s ease',
  },
  statsRow: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  statChip: {
    padding: '3px 10px',
    borderRadius: 99,
    fontSize: 11,
    fontWeight: 600,
  },
  invitePanel: {
    display: 'grid',
    gridTemplateColumns: '1fr 360px',
    gap: 24,
    alignItems: 'start',
  },
  inviteCard: {
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-xl)',
    padding: '32px 36px',
    border: '1px solid var(--ink-ghost)',
    boxShadow: 'var(--shadow-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  inviteHeader: {
    display: 'flex',
    gap: 16,
    alignItems: 'flex-start',
  },
  inviteEmoji: {
    fontSize: 36,
    flexShrink: 0,
  },
  inviteTitle: {
    fontSize: 22,
    fontFamily: "'Playfair Display', serif",
    marginBottom: 6,
  },
  inviteSub: {
    fontSize: 14,
    color: 'var(--ink-light)',
    lineHeight: 1.5,
  },
  codeSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  codeLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--ink-mid)',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
  },
  codeDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    background: 'var(--cream)',
    border: '2px dashed var(--parchment)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 20px',
  },
  codeText: {
    flex: 1,
    fontSize: 36,
    fontWeight: 700,
    letterSpacing: '10px',
    color: 'var(--forest)',
  },
  copyBtn: {
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 13,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
    transition: 'all var(--transition)',
    whiteSpace: 'nowrap',
  },
  codeHint: {
    fontSize: 12,
    color: 'var(--ink-light)',
  },
  orDivider: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  orLine: {
    flex: 1,
    height: 1,
    background: 'var(--parchment)',
  },
  orText: {
    fontSize: 12,
    color: 'var(--ink-light)',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  linkSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  linkRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  linkBox: {
    flex: 1,
    background: 'var(--cream)',
    border: '1.5px solid var(--parchment)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 14px',
    overflow: 'hidden',
  },
  linkText: {
    fontSize: 12,
    color: 'var(--ink-mid)',
    whiteSpace: 'nowrap',
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  regenerateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  regenBtn: {
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    background: 'transparent',
    color: 'var(--ink-mid)',
    border: '1.5px solid var(--parchment)',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all var(--transition)',
  },
  regenNote: {
    fontSize: 12,
    color: 'var(--ink-light)',
  },
  howItWorks: {
    background: 'var(--forest)',
    borderRadius: 'var(--radius-xl)',
    padding: '28px 28px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  howTitle: {
    fontSize: 18,
    fontFamily: "'Playfair Display', serif",
    color: 'var(--cream)',
  },
  steps: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  step: {
    display: 'flex',
    gap: 14,
    alignItems: 'flex-start',
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: 'var(--terracotta)',
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepText: {
    fontSize: 14,
    color: 'rgba(251,247,240,0.75)',
    lineHeight: 1.5,
    paddingTop: 4,
  },
};
