import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useFamilyStore } from '../stores/familyStore';
import { useTaskStore } from '../stores/taskStore';
import { useTaskListStore } from '../stores/taskListStore';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import type { Task, TaskPriority } from '../types';

const LIST_COLORS = ['#C4622D', '#4E7A4E', '#4A7FB5', '#E8A53A', '#7A6050', '#9B59B6'];
const LIST_ICONS = ['📋', '🏠', '💻', '📚', '🛒', '🎯', '💪', '🎉', '⭐', '🔧'];

type StatusFilter = 'all' | 'pending' | 'in_progress' | 'completed';

export default function TasksPage() {
  const { user } = useAuthStore();
  const { family, members, loadFamily } = useFamilyStore();
  const { tasks, loadTasks } = useTaskStore();
  const { lists, loadLists, createList, updateList, deleteList } = useTaskListStore();

  const [selectedList, setSelectedList] = useState<string | null>(null); // null = all tasks
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);

  // New list form
  const [showNewList, setShowNewList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState(LIST_COLORS[0]);
  const [newListIcon, setNewListIcon] = useState(LIST_ICONS[0]);

  // Edit list
  const [editListId, setEditListId] = useState<string | null>(null);
  const [editListName, setEditListName] = useState('');

  useEffect(() => {
    if (user?.familyId) {
      loadFamily(user.familyId);
      loadTasks(user.familyId);
      loadLists(user.familyId);
    }
  }, [user?.familyId]);

  const handleCreateList = () => {
    if (!newListName.trim() || !user || !family) return;
    createList(newListName.trim(), newListColor, newListIcon, family.id, user.id);
    setNewListName('');
    setNewListColor(LIST_COLORS[0]);
    setNewListIcon(LIST_ICONS[0]);
    setShowNewList(false);
  };

  const filtered = tasks.filter((t) => {
    if (selectedList !== null && t.listId !== selectedList) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const activeList = selectedList ? lists.find((l) => l.id === selectedList) : null;
  const taskCountForList = (listId: string) => tasks.filter((t) => t.listId === listId).length;
  const pendingCountForList = (listId: string) => tasks.filter((t) => t.listId === listId && t.status === 'pending').length;

  const openEdit = (task: Task) => { setEditTask(task); setModalOpen(true); };
  const openNew = () => { setEditTask(null); setModalOpen(true); };

  return (
    <div style={styles.root}>
      {/* ── Left sidebar: lists ── */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <h2 style={styles.sidebarTitle}>Task Lists</h2>
          <button style={styles.addListIconBtn} onClick={() => setShowNewList(true)} title="New list">+</button>
        </div>

        <nav style={styles.listNav}>
          {/* All tasks */}
          <button
            style={{ ...styles.listNavItem, ...(selectedList === null ? styles.listNavItemActive : {}) }}
            onClick={() => setSelectedList(null)}
          >
            <span style={styles.listNavIcon}>📋</span>
            <span style={styles.listNavLabel}>All Tasks</span>
            <span style={styles.listNavCount}>{tasks.length}</span>
          </button>

          {/* Unlisted */}
          <button
            style={{ ...styles.listNavItem, ...(selectedList === 'unlisted' ? styles.listNavItemActive : {}) }}
            onClick={() => setSelectedList('unlisted')}
          >
            <span style={styles.listNavIcon}>·</span>
            <span style={styles.listNavLabel}>No List</span>
            <span style={styles.listNavCount}>{tasks.filter((t) => !t.listId).length}</span>
          </button>

          {lists.length > 0 && <div style={styles.navDivider} />}

          {lists.map((list) => (
            <div key={list.id} style={styles.listNavRow}>
              {editListId === list.id ? (
                <div style={styles.inlineEdit}>
                  <input
                    style={styles.inlineInput}
                    value={editListName}
                    onChange={(e) => setEditListName(e.target.value)}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { updateList(list.id, { name: editListName }); setEditListId(null); }
                      if (e.key === 'Escape') setEditListId(null);
                    }}
                  />
                  <button style={styles.inlineSave} onClick={() => { updateList(list.id, { name: editListName }); setEditListId(null); }}>✓</button>
                </div>
              ) : (
                <button
                  style={{
                    ...styles.listNavItem,
                    ...(selectedList === list.id ? { ...styles.listNavItemActive, background: list.color + '18', color: list.color } : {}),
                  }}
                  onClick={() => setSelectedList(list.id)}
                >
                  <span style={{ ...styles.listDot, background: list.color }}>{list.icon}</span>
                  <span style={styles.listNavLabel}>{list.name}</span>
                  <span style={styles.listNavCount}>{taskCountForList(list.id)}</span>
                </button>
              )}
              <div style={styles.listRowActions}>
                <button
                  style={styles.listActionBtn}
                  title="Rename"
                  onClick={(e) => { e.stopPropagation(); setEditListId(list.id); setEditListName(list.name); }}
                >✎</button>
                <button
                  style={{ ...styles.listActionBtn, color: '#E85D4A' }}
                  title="Delete"
                  onClick={(e) => { e.stopPropagation(); if (window.confirm(`Delete "${list.name}"?`)) { deleteList(list.id); if (selectedList === list.id) setSelectedList(null); } }}
                >✕</button>
              </div>
            </div>
          ))}
        </nav>

        {/* New list form */}
        {showNewList && (
          <div style={styles.newListForm} className="fade-in">
            <div style={styles.iconPickerRow}>
              {LIST_ICONS.slice(0, 5).map((ic) => (
                <button key={ic} style={{ ...styles.iconPickBtn, ...(newListIcon === ic ? styles.iconPickBtnActive : {}) }} onClick={() => setNewListIcon(ic)}>{ic}</button>
              ))}
              {LIST_ICONS.slice(5).map((ic) => (
                <button key={ic} style={{ ...styles.iconPickBtn, ...(newListIcon === ic ? styles.iconPickBtnActive : {}) }} onClick={() => setNewListIcon(ic)}>{ic}</button>
              ))}
            </div>
            <div style={styles.colorPickerRow}>
              {LIST_COLORS.map((c) => (
                <button key={c} style={{ ...styles.colorDot, background: c, outline: newListColor === c ? `3px solid ${c}` : 'none', outlineOffset: 2 }} onClick={() => setNewListColor(c)} />
              ))}
            </div>
            <input
              style={styles.newListInput}
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="List name..."
              onKeyDown={(e) => { if (e.key === 'Enter') handleCreateList(); if (e.key === 'Escape') setShowNewList(false); }}
              autoFocus
            />
            <div style={styles.newListActions}>
              <button style={styles.newListCancel} onClick={() => { setShowNewList(false); setNewListName(''); }}>Cancel</button>
              <button
                style={{ ...styles.newListSave, background: newListColor, opacity: !newListName.trim() ? 0.5 : 1 }}
                disabled={!newListName.trim()}
                onClick={handleCreateList}
              >
                {newListIcon} Create
              </button>
            </div>
          </div>
        )}

        {/* List stats strip */}
        {activeList && (
          <div style={{ ...styles.listStats, borderLeft: `3px solid ${activeList.color}` }}>
            <div style={styles.listStatRow}>
              <span style={styles.listStatLabel}>Total</span>
              <span style={styles.listStatVal}>{taskCountForList(activeList.id)}</span>
            </div>
            <div style={styles.listStatRow}>
              <span style={styles.listStatLabel}>Pending</span>
              <span style={{ ...styles.listStatVal, color: '#E8A53A' }}>{pendingCountForList(activeList.id)}</span>
            </div>
            <div style={styles.listStatRow}>
              <span style={styles.listStatLabel}>Done</span>
              <span style={{ ...styles.listStatVal, color: '#5A9E6A' }}>{tasks.filter((t) => t.listId === activeList.id && t.status === 'completed').length}</span>
            </div>
          </div>
        )}
      </aside>

      {/* ── Main content ── */}
      <div style={styles.main}>
        {/* Header */}
        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.title}>
              {activeList ? (
                <><span style={{ color: activeList.color }}>{activeList.icon}</span> {activeList.name}</>
              ) : selectedList === 'unlisted' ? 'No List' : 'All Tasks'}
            </h1>
            <p style={styles.sub}>{filtered.length} task{filtered.length !== 1 ? 's' : ''}</p>
          </div>
          <button style={styles.newBtn} onClick={openNew}>+ New Task</button>
        </div>

        {/* Filter bar */}
        <div style={styles.filterBar}>
          <div style={styles.statusTabs}>
            {(['all', 'pending', 'in_progress', 'completed'] as StatusFilter[]).map((s) => (
              <button
                key={s}
                style={{ ...styles.statusTab, ...(statusFilter === s ? styles.statusTabActive : {}) }}
                onClick={() => setStatusFilter(s)}
              >
                {s === 'all' ? 'All' : s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <div style={styles.filterRight}>
            <div style={styles.searchBox}>
              <span style={{ color: 'var(--ink-light)', fontSize: 15 }}>⌕</span>
              <input
                style={styles.searchInput}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
              />
            </div>
            <select style={styles.select} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}>
              <option value="all">All priorities</option>
              <option value="high">↑ High</option>
              <option value="medium">→ Medium</option>
              <option value="low">↓ Low</option>
            </select>
          </div>
        </div>

        {/* Tasks grid */}
        {filtered.length === 0 ? (
          <div style={styles.empty}>
            <span style={{ fontSize: 40, marginBottom: 12, display: 'block' }}>
              {activeList ? activeList.icon : '📋'}
            </span>
            <h3 style={{ fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>
              {search ? `No tasks match "${search}"` : activeList ? `No tasks in ${activeList.name}` : 'No tasks yet'}
            </h3>
            <p style={{ color: 'var(--ink-light)', fontSize: 14, marginBottom: 20 }}>
              {activeList ? `Add tasks to this list using the New Task button.` : 'Create your first task to get started.'}
            </p>
            <button style={styles.emptyBtn} onClick={openNew}>+ New Task</button>
          </div>
        ) : (
          <div style={styles.grid}>
            {filtered.map((task, i) => (
              <div key={task.id} className={`fade-in delay-${Math.min(i + 1, 5)}`}>
                <TaskCard task={task} members={members} onClick={() => openEdit(task)} />
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <TaskModal
          task={editTask}
          members={members}
          familyId={family?.id ?? ''}
          onClose={() => { setModalOpen(false); setEditTask(null); }}
        />
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    height: '100vh',
    overflow: 'hidden',
  },
  sidebar: {
    width: 236,
    minWidth: 236,
    background: 'var(--surface-raised)',
    borderRight: '1px solid var(--ink-ghost)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 12px 20px',
    overflowY: 'auto',
    gap: 4,
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 4px 12px',
  },
  sidebarTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: 'var(--ink-mid)',
    textTransform: 'uppercase',
    letterSpacing: '0.6px',
  },
  addListIconBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    background: 'var(--terracotta)',
    color: '#fff',
    fontSize: 18,
    lineHeight: 1,
    fontWeight: 400,
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listNav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  listNavRow: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  listNavItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    padding: '8px 10px',
    borderRadius: 'var(--radius-sm)',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: 13,
    color: 'var(--ink-mid)',
    fontWeight: 500,
    transition: 'all var(--transition)',
    width: '100%',
    textAlign: 'left',
  },
  listNavItemActive: {
    background: 'var(--forest)',
    color: 'var(--cream)',
    fontWeight: 600,
  },
  listNavIcon: {
    fontSize: 15,
    flexShrink: 0,
    width: 20,
    textAlign: 'center',
  },
  listNavLabel: {
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  listNavCount: {
    fontSize: 11,
    fontWeight: 700,
    opacity: 0.6,
    flexShrink: 0,
    minWidth: 16,
    textAlign: 'right',
  },
  listDot: {
    width: 20,
    height: 20,
    borderRadius: 5,
    fontSize: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: '#fff',
  },
  listRowActions: {
    display: 'none',
    gap: 2,
    position: 'absolute',
    right: 4,
  },
  listActionBtn: {
    width: 22,
    height: 22,
    borderRadius: 4,
    background: 'var(--cream-dark)',
    border: 'none',
    cursor: 'pointer',
    fontSize: 11,
    color: 'var(--ink-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDivider: {
    height: 1,
    background: 'var(--ink-ghost)',
    margin: '6px 4px',
  },
  inlineEdit: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    padding: '4px 6px',
    width: '100%',
  },
  inlineInput: {
    flex: 1,
    padding: '4px 8px',
    borderRadius: 6,
    border: '1.5px solid var(--terracotta)',
    background: 'var(--cream)',
    fontSize: 13,
    color: 'var(--ink)',
  },
  inlineSave: {
    width: 26,
    height: 26,
    borderRadius: 6,
    background: 'var(--terracotta)',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    fontSize: 13,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  newListForm: {
    margin: '10px 0 4px',
    background: 'var(--cream)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 10px',
    border: '1.5px solid var(--parchment)',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  iconPickerRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 4,
  },
  iconPickBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    border: '1.5px solid var(--parchment)',
    background: 'var(--surface-raised)',
    fontSize: 14,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all var(--transition)',
  },
  iconPickBtnActive: {
    border: '2px solid var(--terracotta)',
    background: 'var(--terracotta-dim)',
    transform: 'scale(1.1)',
  },
  colorPickerRow: {
    display: 'flex',
    gap: 5,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 20,
    height: 20,
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
    transition: 'transform 0.15s',
  },
  newListInput: {
    padding: '7px 10px',
    borderRadius: 6,
    border: '1.5px solid var(--parchment)',
    background: 'var(--surface-raised)',
    fontSize: 13,
    color: 'var(--ink)',
    width: '100%',
  },
  newListActions: {
    display: 'flex',
    gap: 6,
  },
  newListCancel: {
    flex: 1,
    padding: '6px',
    borderRadius: 6,
    background: 'transparent',
    border: '1.5px solid var(--parchment)',
    color: 'var(--ink-mid)',
    fontSize: 12,
    fontWeight: 500,
    cursor: 'pointer',
  },
  newListSave: {
    flex: 1,
    padding: '6px',
    borderRadius: 6,
    color: '#fff',
    border: 'none',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'opacity 0.15s',
  },
  listStats: {
    margin: '12px 4px 0',
    padding: '10px 12px',
    background: 'var(--cream)',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
  },
  listStatRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listStatLabel: {
    fontSize: 11,
    color: 'var(--ink-light)',
    fontWeight: 500,
  },
  listStatVal: {
    fontSize: 13,
    fontWeight: 700,
    color: 'var(--ink)',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  pageHeader: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    padding: '28px 32px 16px',
  },
  title: {
    fontSize: 30,
    fontFamily: "'Playfair Display', serif",
    marginBottom: 4,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  sub: {
    fontSize: 13,
    color: 'var(--ink-light)',
  },
  newBtn: {
    padding: '9px 20px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--terracotta)',
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    boxShadow: 'var(--shadow-sm)',
  },
  filterBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: '0 32px 16px',
    flexWrap: 'wrap',
  },
  statusTabs: {
    display: 'flex',
    gap: 3,
    background: 'var(--surface-raised)',
    padding: 3,
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--ink-ghost)',
  },
  statusTab: {
    padding: '6px 13px',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--ink-light)',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    transition: 'all var(--transition)',
    whiteSpace: 'nowrap',
  },
  statusTabActive: {
    background: 'var(--forest)',
    color: 'var(--cream)',
  },
  filterRight: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 7,
    background: 'var(--surface-raised)',
    border: '1.5px solid var(--parchment)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 11px',
  },
  searchInput: {
    border: 'none',
    background: 'transparent',
    fontSize: 13,
    color: 'var(--ink)',
    width: 150,
  },
  select: {
    padding: '7px 11px',
    borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--parchment)',
    background: 'var(--surface-raised)',
    fontSize: 12,
    color: 'var(--ink)',
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
    gap: 12,
    padding: '0 32px 40px',
    overflowY: 'auto',
    flex: 1,
    alignContent: 'start',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 24px',
    margin: '0 32px',
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-xl)',
    border: '1px dashed var(--parchment)',
  },
  emptyBtn: {
    padding: '9px 22px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--terracotta)',
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
  },
};
