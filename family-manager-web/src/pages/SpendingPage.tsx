import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useFamilyStore } from '../stores/familyStore';
import { useExpenseStore } from '../stores/expenseStore';
import type { Expense, ExpenseCategory, CreateExpenseInput } from '../types';

// ── Category config ───────────────────────────────────────────────────────────
const CATEGORIES: Record<ExpenseCategory, { label: string; icon: string; color: string }> = {
  food:          { label: 'Food & Groceries', icon: '🛒', color: '#E8A53A' },
  utilities:     { label: 'Utilities & Bills', icon: '💡', color: '#4A7FB5' },
  transport:     { label: 'Transport',         icon: '🚗', color: '#C4622D' },
  education:     { label: 'Education',         icon: '📚', color: '#7A9B76' },
  health:        { label: 'Health',            icon: '🏥', color: '#E85D4A' },
  entertainment: { label: 'Entertainment',     icon: '🎬', color: '#9B59B6' },
  shopping:      { label: 'Shopping',          icon: '🛍️', color: '#1ABC9C' },
  other:         { label: 'Other',             icon: '📦', color: '#7A6050' },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

const monthLabel = (m: string) => {
  const [y, mo] = m.split('-');
  return new Date(Number(y), Number(mo) - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};

const prevMonth = (m: string) => {
  const [y, mo] = m.split('-').map(Number);
  const d = new Date(y, mo - 2);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const nextMonth = (m: string) => {
  const [y, mo] = m.split('-').map(Number);
  const d = new Date(y, mo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const currentMonthKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

// ── Main page ─────────────────────────────────────────────────────────────────
export default function SpendingPage() {
  const { user } = useAuthStore();
  const { family, members, loadFamily } = useFamilyStore();
  const { expenses, loadExpenses, softDelete, restore, addExpense, getActiveByMonth, getByMonth } = useExpenseStore();

  const [month, setMonth] = useState(currentMonthKey());
  const [showDeleted, setShowDeleted] = useState(false);
  const [filterCategory, setFilterCategory] = useState<ExpenseCategory | 'all'>('all');
  const [filterPaidBy, setFilterPaidBy] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (user?.familyId) {
      loadFamily(user.familyId);
      loadExpenses(user.familyId);
    }
  }, [user?.familyId]);

  const activeExpenses = getActiveByMonth(month);
  const allMonthExpenses = getByMonth(month);

  // Apply filters to the display list
  const displayList = (showDeleted ? allMonthExpenses : activeExpenses).filter((e) => {
    if (filterCategory !== 'all' && e.category !== filterCategory) return false;
    if (filterPaidBy !== 'all' && e.paidBy !== filterPaidBy) return false;
    return true;
  });

  // Stats
  const total = activeExpenses.reduce((s, e) => s + e.amount, 0);
  const familyTotal = activeExpenses.filter((e) => !e.isPersonal).reduce((s, e) => s + e.amount, 0);
  const personalTotal = activeExpenses.filter((e) => e.isPersonal).reduce((s, e) => s + e.amount, 0);
  const deletedCount = allMonthExpenses.filter((e) => e.deletedAt).length;

  // Category breakdown
  const categoryTotals = Object.keys(CATEGORIES).map((cat) => {
    const c = cat as ExpenseCategory;
    const amt = activeExpenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0);
    return { cat: c, amt, pct: total > 0 ? (amt / total) * 100 : 0 };
  }).filter((c) => c.amt > 0).sort((a, b) => b.amt - a.amt);

  // Per-member breakdown
  const memberTotals = members.map((m) => ({
    member: m,
    amt: activeExpenses.filter((e) => e.paidBy === m.id).reduce((s, e) => s + e.amount, 0),
  })).filter((m) => m.amt > 0);

  return (
    <div style={s.page}>
      {/* ── Page header ── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.title}>Spending Tracker</h1>
          <p style={s.sub}>{family?.name} · track and manage your family expenses</p>
        </div>
        <button style={s.addBtn} onClick={() => setShowModal(true)}>+ Add Expense</button>
      </div>

      {/* ── Month navigator ── */}
      <div style={s.monthNav}>
        <button style={s.monthArrow} onClick={() => setMonth(prevMonth(month))}>‹</button>
        <div style={s.monthLabel}>
          <span style={s.monthText}>{monthLabel(month)}</span>
          {month !== currentMonthKey() && (
            <button style={s.todayBtn} onClick={() => setMonth(currentMonthKey())}>Today</button>
          )}
        </div>
        <button
          style={{ ...s.monthArrow, opacity: month >= currentMonthKey() ? 0.3 : 1 }}
          disabled={month >= currentMonthKey()}
          onClick={() => setMonth(nextMonth(month))}
        >›</button>
      </div>

      {/* ── Summary stats ── */}
      <div style={s.statsRow}>
        {[
          { label: 'Total Spent',    value: fmt(total),         sub: `${activeExpenses.length} entries`, color: 'var(--ink)',     bg: 'var(--cream-dark)' },
          { label: 'Family',         value: fmt(familyTotal),   sub: `${activeExpenses.filter(e=>!e.isPersonal).length} shared`, color: '#C4622D',        bg: 'rgba(196,98,45,0.09)' },
          { label: 'Personal',       value: fmt(personalTotal), sub: `${activeExpenses.filter(e=>e.isPersonal).length} private`, color: '#4A7FB5',        bg: 'rgba(74,127,181,0.09)' },
          { label: 'Removed',        value: String(deletedCount), sub: 'soft deleted',                 color: '#7A6050',        bg: 'rgba(122,96,80,0.09)' },
        ].map((stat, i) => (
          <div key={stat.label} style={{ ...s.statCard, background: stat.bg }} className={`fade-in delay-${i + 1}`}>
            <div style={{ ...s.statValue, color: stat.color }}>{stat.value}</div>
            <div style={s.statLabel}>{stat.label}</div>
            <div style={s.statSub}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Two-column layout ── */}
      <div style={s.body}>

        {/* Left: breakdown panels */}
        <div style={s.leftCol}>

          {/* Category breakdown */}
          <div style={s.panel}>
            <h3 style={s.panelTitle}>By Category</h3>
            {categoryTotals.length === 0 ? (
              <p style={s.emptyNote}>No expenses this month.</p>
            ) : (
              <div style={s.catList}>
                {categoryTotals.map((c) => {
                  const cfg = CATEGORIES[c.cat];
                  return (
                    <button
                      key={c.cat}
                      style={{
                        ...s.catRow,
                        ...(filterCategory === c.cat ? { background: cfg.color + '12', outline: `1.5px solid ${cfg.color}44` } : {}),
                      }}
                      onClick={() => setFilterCategory(filterCategory === c.cat ? 'all' : c.cat)}
                    >
                      <span style={{ ...s.catIcon, background: cfg.color + '20', color: cfg.color }}>{cfg.icon}</span>
                      <div style={s.catInfo}>
                        <div style={s.catName}>{cfg.label}</div>
                        <div style={s.catBar}>
                          <div style={{ ...s.catBarFill, width: `${c.pct}%`, background: cfg.color }} />
                        </div>
                      </div>
                      <div style={s.catAmt}>
                        <div style={{ ...s.catAmtVal, color: cfg.color }}>{fmt(c.amt)}</div>
                        <div style={s.catPct}>{c.pct.toFixed(0)}%</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Per-member breakdown */}
          <div style={s.panel}>
            <h3 style={s.panelTitle}>By Member</h3>
            {memberTotals.length === 0 ? (
              <p style={s.emptyNote}>No expenses this month.</p>
            ) : (
              <div style={s.memberList}>
                {memberTotals.map((m) => (
                  <button
                    key={m.member.id}
                    style={{
                      ...s.memberRow,
                      ...(filterPaidBy === m.member.id ? { background: 'rgba(78,122,78,0.10)', outline: '1.5px solid rgba(78,122,78,0.3)' } : {}),
                    }}
                    onClick={() => setFilterPaidBy(filterPaidBy === m.member.id ? 'all' : m.member.id)}
                  >
                    <img
                      src={m.member.avatarUrl ?? `https://api.dicebear.com/7.x/personas/svg?seed=${m.member.id}`}
                      alt={m.member.fullName}
                      style={s.memberAvatar}
                      onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(m.member.fullName)}&background=4E7A4E&color=fff&size=36`; }}
                    />
                    <div style={s.memberInfo}>
                      <div style={s.memberName}>{m.member.fullName}</div>
                      <div style={s.memberBar}>
                        <div style={{ ...s.memberBarFill, width: total > 0 ? `${(m.amt / total) * 100}%` : '0%' }} />
                      </div>
                    </div>
                    <div style={s.memberAmt}>{fmt(m.amt)}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: expense list */}
        <div style={s.rightCol}>
          {/* List toolbar */}
          <div style={s.listToolbar}>
            <div style={s.activeFilters}>
              {filterCategory !== 'all' && (
                <span style={{ ...s.filterChip, background: CATEGORIES[filterCategory].color + '18', color: CATEGORIES[filterCategory].color, borderColor: CATEGORIES[filterCategory].color + '40' }}>
                  {CATEGORIES[filterCategory].icon} {CATEGORIES[filterCategory].label}
                  <button style={s.chipClear} onClick={() => setFilterCategory('all')}>✕</button>
                </span>
              )}
              {filterPaidBy !== 'all' && (
                <span style={{ ...s.filterChip, background: 'rgba(78,122,78,0.10)', color: 'var(--forest-accent)', borderColor: 'rgba(78,122,78,0.25)' }}>
                  {members.find(m => m.id === filterPaidBy)?.fullName}
                  <button style={s.chipClear} onClick={() => setFilterPaidBy('all')}>✕</button>
                </span>
              )}
            </div>
            <label style={s.deletedToggle}>
              <input
                type="checkbox"
                checked={showDeleted}
                onChange={(e) => setShowDeleted(e.target.checked)}
                style={{ accentColor: 'var(--ink-light)' }}
              />
              <span style={{ fontSize: 12, color: 'var(--ink-light)' }}>Show removed ({deletedCount})</span>
            </label>
          </div>

          {displayList.length === 0 ? (
            <div style={s.emptyList}>
              <span style={{ fontSize: 36, marginBottom: 10, display: 'block' }}>💸</span>
              <h3 style={{ fontFamily: "'Playfair Display', serif", marginBottom: 6 }}>No expenses here</h3>
              <p style={{ fontSize: 13, color: 'var(--ink-light)', marginBottom: 18 }}>
                {filterCategory !== 'all' || filterPaidBy !== 'all'
                  ? 'Try clearing the filters above.'
                  : 'Add your first expense for this month.'}
              </p>
              <button style={s.emptyAddBtn} onClick={() => setShowModal(true)}>+ Add Expense</button>
            </div>
          ) : (
            <div style={s.expenseList}>
              {displayList.map((exp, i) => (
                <ExpenseRow
                  key={exp.id}
                  expense={exp}
                  paidByName={members.find(m => m.id === exp.paidBy)?.fullName ?? 'Unknown'}
                  paidByAvatar={members.find(m => m.id === exp.paidBy)?.avatarUrl}
                  onDelete={() => softDelete(exp.id)}
                  onRestore={() => restore(exp.id)}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Add expense modal ── */}
      {showModal && (
        <AddExpenseModal
          members={members}
          defaultPaidBy={user?.id ?? ''}
          onClose={() => setShowModal(false)}
          onAdd={(input) => {
            if (family) addExpense(input, family.id);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}

// ── Expense row ───────────────────────────────────────────────────────────────
function ExpenseRow({ expense, paidByName, paidByAvatar, onDelete, onRestore, index }: {
  expense: Expense;
  paidByName: string;
  paidByAvatar?: string;
  onDelete: () => void;
  onRestore: () => void;
  index: number;
}) {
  const cfg = CATEGORIES[expense.category];
  const isDeleted = !!expense.deletedAt;
  const d = new Date(expense.date);
  const dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div
      style={{
        ...s.expenseRow,
        opacity: isDeleted ? 0.45 : 1,
        background: isDeleted ? 'var(--cream)' : 'var(--surface-raised)',
      }}
      className={`fade-in delay-${Math.min(index + 1, 5)}`}
    >
      {/* Category icon */}
      <div style={{ ...s.expIcon, background: cfg.color + '18', color: cfg.color }}>{cfg.icon}</div>

      {/* Main info */}
      <div style={s.expMain}>
        <div style={{ ...s.expTitle, textDecoration: isDeleted ? 'line-through' : 'none' }}>
          {expense.title}
          {expense.isPersonal && <span style={s.personalBadge} className="caveat">personal</span>}
          {isDeleted && <span style={s.deletedBadge}>removed</span>}
        </div>
        <div style={s.expMeta}>
          <span style={{ ...s.catPill, background: cfg.color + '14', color: cfg.color }}>{cfg.label}</span>
          {expense.note && <span style={s.noteText}>· {expense.note}</span>}
        </div>
      </div>

      {/* Paid by */}
      <div style={s.expPaidBy}>
        <img
          src={paidByAvatar ?? `https://api.dicebear.com/7.x/personas/svg?seed=${expense.paidBy}`}
          alt={paidByName}
          style={s.paidByAvatar}
          onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(paidByName)}&background=4E7A4E&color=fff&size=24`; }}
        />
        <span style={s.paidByName}>{paidByName.split(' ')[0]}</span>
      </div>

      {/* Date */}
      <div style={s.expDate}>{dateStr}</div>

      {/* Amount */}
      <div style={{ ...s.expAmount, color: isDeleted ? 'var(--ink-light)' : 'var(--ink)' }}>
        {fmt(expense.amount)}
      </div>

      {/* Action */}
      <div style={s.expAction}>
        {!isDeleted ? (
          <button
            style={s.deleteRowBtn}
            title="Remove expense"
            onClick={onDelete}
          >
            🗑
          </button>
        ) : (
          <button
            style={s.restoreRowBtn}
            title="Restore"
            onClick={onRestore}
          >
            ↺
          </button>
        )}
      </div>
    </div>
  );
}

// ── Add Expense Modal ─────────────────────────────────────────────────────────
function AddExpenseModal({ members, defaultPaidBy, onClose, onAdd }: {
  members: ReturnType<typeof useFamilyStore>['members'];
  defaultPaidBy: string;
  onClose: () => void;
  onAdd: (input: CreateExpenseInput) => void;
}) {
  const today = new Date().toISOString().split('T')[0];

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [paidBy, setPaidBy] = useState(defaultPaidBy);
  const [date, setDate] = useState(today);
  const [isPersonal, setIsPersonal] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!title.trim()) { setError('Title is required.'); return; }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { setError('Enter a valid amount greater than 0.'); return; }
    onAdd({ title: title.trim(), amount: amt, category, paidBy, isPersonal, date, note: note.trim() || undefined });
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div style={m.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={m.modal} className="scale-in">
        <div style={m.header}>
          <h3 style={m.title}>Add Expense</h3>
          <button style={m.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={m.body}>
          {/* Title */}
          <div style={m.field}>
            <label style={m.label}>Description *</label>
            <input style={m.input} value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} placeholder="e.g. Monthly grocery run" autoFocus />
          </div>

          {/* Amount */}
          <div style={m.field}>
            <label style={m.label}>Amount (₹) *</label>
            <div style={m.amountWrap}>
              <span style={m.currencySign}>₹</span>
              <input
                style={{ ...m.input, paddingLeft: 32, borderRadius: 'var(--radius-sm)' }}
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setError(''); }}
                placeholder="0.00"
              />
            </div>
            {error && <p style={m.error}>{error}</p>}
          </div>

          {/* Category */}
          <div style={m.field}>
            <label style={m.label}>Category</label>
            <div style={m.catGrid}>
              {(Object.entries(CATEGORIES) as [ExpenseCategory, typeof CATEGORIES['food']][]).map(([key, cfg]) => (
                <button
                  key={key}
                  style={{
                    ...m.catBtn,
                    ...(category === key ? { background: cfg.color + '18', borderColor: cfg.color, color: cfg.color } : {}),
                  }}
                  onClick={() => setCategory(key)}
                >
                  <span>{cfg.icon}</span>
                  <span style={{ fontSize: 10 }}>{cfg.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Paid by + Date */}
          <div style={m.row}>
            <div style={{ ...m.field, flex: 1 }}>
              <label style={m.label}>Paid By</label>
              <select style={m.input} value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                {members.map((mem) => (
                  <option key={mem.id} value={mem.id}>{mem.fullName}</option>
                ))}
              </select>
            </div>
            <div style={{ ...m.field, flex: 1 }}>
              <label style={m.label}>Date</label>
              <input style={m.input} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          {/* Note */}
          <div style={m.field}>
            <label style={m.label}>Note (optional)</label>
            <input style={m.input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any additional details..." />
          </div>

          {/* Personal toggle */}
          <label style={m.checkRow}>
            <input type="checkbox" checked={isPersonal} onChange={(e) => setIsPersonal(e.target.checked)} style={{ accentColor: 'var(--terracotta)' }} />
            <span style={m.label}>Personal expense (not shared with family)</span>
          </label>
        </div>

        <div style={m.footer}>
          <button style={m.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={{ ...m.saveBtn, opacity: !title.trim() || !amount ? 0.5 : 1 }} onClick={handleSubmit}>
            Add Expense
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page styles ───────────────────────────────────────────────────────────────
const s: Record<string, React.CSSProperties> = {
  page: { padding: '32px 36px 48px', maxWidth: 1280, margin: '0 auto', width: '100%' },
  pageHeader: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 36, fontFamily: "'Playfair Display', serif", marginBottom: 4 },
  sub: { fontSize: 14, color: 'var(--ink-light)' },
  addBtn: { padding: '10px 22px', borderRadius: 'var(--radius-md)', background: 'var(--terracotta)', color: '#fff', fontSize: 14, fontWeight: 700, border: 'none', cursor: 'pointer', boxShadow: 'var(--shadow-md)' },

  monthNav: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 },
  monthArrow: { width: 34, height: 34, borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--parchment)', background: 'var(--surface-raised)', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-mid)', transition: 'all var(--transition)' },
  monthLabel: { display: 'flex', alignItems: 'center', gap: 10 },
  monthText: { fontSize: 18, fontFamily: "'Playfair Display', serif", fontWeight: 600, color: 'var(--ink)' },
  todayBtn: { padding: '3px 10px', borderRadius: 99, background: 'var(--terracotta-dim)', color: 'var(--terracotta)', fontSize: 11, fontWeight: 700, border: 'none', cursor: 'pointer' },

  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 26 },
  statCard: { borderRadius: 'var(--radius-lg)', padding: '18px 20px', border: '1px solid var(--ink-ghost)', display: 'flex', flexDirection: 'column', gap: 3 },
  statValue: { fontSize: 26, fontFamily: "'Playfair Display', serif", fontWeight: 700, lineHeight: 1 },
  statLabel: { fontSize: 12, fontWeight: 700, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: 4 },
  statSub: { fontSize: 11, color: 'var(--ink-light)' },

  body: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: 22, alignItems: 'start' },
  leftCol: { display: 'flex', flexDirection: 'column', gap: 16 },
  rightCol: { display: 'flex', flexDirection: 'column', gap: 12 },

  panel: { background: 'var(--surface-raised)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', border: '1px solid var(--ink-ghost)', boxShadow: 'var(--shadow-sm)' },
  panelTitle: { fontSize: 15, fontFamily: "'Playfair Display', serif", marginBottom: 14, color: 'var(--ink)' },
  emptyNote: { fontSize: 13, color: 'var(--ink-light)', fontStyle: 'italic' },

  catList: { display: 'flex', flexDirection: 'column', gap: 6 },
  catRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'transparent', border: '1.5px solid transparent', cursor: 'pointer', transition: 'all var(--transition)', width: '100%', textAlign: 'left' },
  catIcon: { width: 32, height: 32, borderRadius: 8, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  catInfo: { flex: 1, minWidth: 0 },
  catName: { fontSize: 12, fontWeight: 600, color: 'var(--ink-mid)', marginBottom: 4 },
  catBar: { height: 4, borderRadius: 99, background: 'var(--cream-dark)', overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: 99, transition: 'width 0.5s ease' },
  catAmt: { textAlign: 'right', flexShrink: 0 },
  catAmtVal: { fontSize: 13, fontWeight: 700 },
  catPct: { fontSize: 10, color: 'var(--ink-light)' },

  memberList: { display: 'flex', flexDirection: 'column', gap: 8 },
  memberRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'transparent', border: '1.5px solid transparent', cursor: 'pointer', transition: 'all var(--transition)', width: '100%', textAlign: 'left' },
  memberAvatar: { width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 },
  memberInfo: { flex: 1 },
  memberName: { fontSize: 13, fontWeight: 600, color: 'var(--ink-mid)', marginBottom: 4 },
  memberBar: { height: 4, borderRadius: 99, background: 'var(--cream-dark)', overflow: 'hidden' },
  memberBarFill: { height: '100%', borderRadius: 99, background: 'var(--sage)', transition: 'width 0.5s ease' },
  memberAmt: { fontSize: 13, fontWeight: 700, color: 'var(--ink)', flexShrink: 0 },

  listToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  activeFilters: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  filterChip: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600, border: '1px solid' },
  chipClear: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, lineHeight: 1, padding: 0, opacity: 0.7 },
  deletedToggle: { display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' },

  expenseList: { display: 'flex', flexDirection: 'column', gap: 6 },
  expenseRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--ink-ghost)', transition: 'opacity var(--transition)', boxShadow: 'var(--shadow-sm)' },
  expIcon: { width: 38, height: 38, borderRadius: 10, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  expMain: { flex: 1, minWidth: 0 },
  expTitle: { fontSize: 14, fontWeight: 600, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  expMeta: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 3, flexWrap: 'wrap' },
  catPill: { fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 99 },
  noteText: { fontSize: 11, color: 'var(--ink-light)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 },
  personalBadge: { fontSize: 12, color: 'var(--sage)', background: 'rgba(122,155,118,0.12)', padding: '1px 7px', borderRadius: 99 },
  deletedBadge: { fontSize: 10, fontWeight: 700, color: '#7A6050', background: 'rgba(122,96,80,0.10)', padding: '2px 7px', borderRadius: 99, textTransform: 'uppercase', letterSpacing: '0.4px' },
  expPaidBy: { display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 },
  paidByAvatar: { width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' },
  paidByName: { fontSize: 12, color: 'var(--ink-mid)', fontWeight: 500, whiteSpace: 'nowrap' },
  expDate: { fontSize: 12, color: 'var(--ink-light)', flexShrink: 0, whiteSpace: 'nowrap' },
  expAmount: { fontSize: 16, fontWeight: 700, flexShrink: 0, minWidth: 80, textAlign: 'right', fontFamily: "'Playfair Display', serif" },
  expAction: { flexShrink: 0 },
  deleteRowBtn: { width: 30, height: 30, borderRadius: 8, background: 'transparent', border: '1px solid var(--ink-ghost)', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all var(--transition)', color: 'var(--ink-light)' },
  restoreRowBtn: { width: 30, height: 30, borderRadius: 8, background: 'rgba(90,158,106,0.10)', border: '1px solid rgba(90,158,106,0.25)', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5A9E6A' },

  emptyList: { textAlign: 'center', padding: '48px 24px', background: 'var(--surface-raised)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--parchment)' },
  emptyAddBtn: { padding: '9px 22px', borderRadius: 'var(--radius-md)', background: 'var(--terracotta)', color: '#fff', fontSize: 13, fontWeight: 600, border: 'none', cursor: 'pointer' },
};

// ── Modal styles ──────────────────────────────────────────────────────────────
const m: Record<string, React.CSSProperties> = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(28,43,28,0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 },
  modal: { background: 'var(--surface-raised)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)', width: '100%', maxWidth: 540, display: 'flex', flexDirection: 'column', overflow: 'hidden', maxHeight: '92vh' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px 14px', borderBottom: '1px solid var(--ink-ghost)', flexShrink: 0 },
  title: { fontSize: 20, fontFamily: "'Playfair Display', serif" },
  closeBtn: { width: 30, height: 30, borderRadius: '50%', background: 'var(--cream-dark)', color: 'var(--ink-light)', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' },
  body: { padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto', flex: 1 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  row: { display: 'flex', gap: 12 },
  label: { fontSize: 11, fontWeight: 700, color: 'var(--ink-mid)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--parchment)', background: 'var(--cream)', fontSize: 14, color: 'var(--ink)', width: '100%' },
  amountWrap: { position: 'relative' },
  currencySign: { position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--ink-mid)', fontWeight: 600, pointerEvents: 'none' },
  error: { fontSize: 12, color: '#E85D4A', marginTop: 2 },
  catGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 },
  catBtn: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '8px 6px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--parchment)', background: 'var(--cream)', cursor: 'pointer', fontSize: 18, color: 'var(--ink-mid)', transition: 'all var(--transition)' },
  checkRow: { display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' },
  footer: { display: 'flex', alignItems: 'center', gap: 8, padding: '14px 22px', borderTop: '1px solid var(--ink-ghost)', background: 'var(--cream)', flexShrink: 0, justifyContent: 'flex-end' },
  cancelBtn: { padding: '8px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--cream-dark)', color: 'var(--ink-mid)', border: '1px solid var(--parchment)', fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  saveBtn: { padding: '8px 22px', borderRadius: 'var(--radius-sm)', background: 'var(--terracotta)', color: '#fff', fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'opacity var(--transition)' },
};
