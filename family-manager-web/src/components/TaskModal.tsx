import { useState, useEffect } from 'react';
import type { Task, User, CreateTaskInput, TaskPriority } from '../types';
import { useTaskStore } from '../stores/taskStore';
import { useTaskListStore } from '../stores/taskListStore';
import { useAuthStore } from '../stores/authStore';

interface Props {
  task?: Task | null;
  members: User[];
  familyId: string;
  onClose: () => void;
}

export default function TaskModal({ task, members, familyId, onClose }: Props) {
  const { user } = useAuthStore();
  const { createTask, updateTask, deleteTask } = useTaskStore();
  const { lists } = useTaskListStore();

  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [assignedTo, setAssignedTo] = useState(task?.assignedTo ?? '');
  const [listId, setListId] = useState(task?.listId ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? task.dueDate.split('T')[0] : ''
  );
  const [isPersonal, setIsPersonal] = useState(task?.isPersonal ?? false);

  const isEditing = !!task;

  const handleSubmit = () => {
    if (!title.trim() || !user) return;
    const input: CreateTaskInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      assignedTo: assignedTo || undefined,
      listId: listId || undefined,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      isPersonal,
    };
    if (isEditing) {
      updateTask(task.id, input);
    } else {
      createTask(input, familyId, user.id);
    }
    onClose();
  };

  const handleDelete = () => {
    if (!task) return;
    if (window.confirm('Delete this task?')) {
      deleteTask(task.id);
      onClose();
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal} className="scale-in">
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>
            {isEditing ? 'Edit Task' : 'New Task'}
          </h3>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Title *</label>
            <input
              style={styles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              autoFocus
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description</label>
            <textarea
              style={{ ...styles.input, ...styles.textarea }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details..."
              rows={3}
            />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Priority</label>
              <select
                style={styles.input}
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="low">↓ Low</option>
                <option value="medium">→ Medium</option>
                <option value="high">↑ High</option>
              </select>
            </div>

            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Due Date</label>
              <input
                style={styles.input}
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Assign To</label>
            <select
              style={styles.input}
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            >
              <option value="">— Unassigned —</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.fullName}</option>
              ))}
            </select>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Task List</label>
            {lists.length > 0 ? (
              <div style={styles.listChips}>
                <button
                  style={{ ...styles.listChip, ...(listId === '' ? styles.listChipActive : {}) }}
                  onClick={() => setListId('')}
                >
                  No list
                </button>
                {lists.map((l) => (
                  <button
                    key={l.id}
                    style={{
                      ...styles.listChip,
                      ...(listId === l.id ? {
                        background: l.color + '20',
                        borderColor: l.color,
                        color: l.color,
                        fontWeight: 700,
                      } : {}),
                    }}
                    onClick={() => setListId(l.id)}
                  >
                    <span>{l.icon}</span> {l.name}
                  </button>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--ink-light)' }}>No lists yet — create one on the Tasks page.</p>
            )}
          </div>

          <label style={styles.checkRow}>
            <input
              type="checkbox"
              checked={isPersonal}
              onChange={(e) => setIsPersonal(e.target.checked)}
              style={styles.checkbox}
            />
            <span style={styles.label}>Personal task (not shared)</span>
          </label>
        </div>

        <div style={styles.actions}>
          {isEditing && (
            <button style={styles.deleteBtn} onClick={handleDelete}>
              Delete
            </button>
          )}
          <div style={{ flex: 1 }} />
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            style={{ ...styles.saveBtn, opacity: !title.trim() ? 0.5 : 1 }}
            onClick={handleSubmit}
            disabled={!title.trim()}
          >
            {isEditing ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(28,43,28,0.55)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 24,
  },
  modal: {
    background: 'var(--surface-raised)',
    borderRadius: 'var(--radius-xl)',
    boxShadow: 'var(--shadow-xl)',
    width: '100%',
    maxWidth: 520,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px 16px',
    borderBottom: '1px solid var(--ink-ghost)',
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "'Playfair Display', serif",
    color: 'var(--ink)',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'var(--cream-dark)',
    color: 'var(--ink-light)',
    fontSize: 13,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: 'none',
    cursor: 'pointer',
  },
  form: {
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    maxHeight: '60vh',
    overflowY: 'auto',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  row: {
    display: 'flex',
    gap: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--ink-mid)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '10px 13px',
    borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--parchment)',
    background: 'var(--cream)',
    fontSize: 14,
    color: 'var(--ink)',
    width: '100%',
  },
  textarea: {
    resize: 'vertical',
    minHeight: 80,
  },
  listChips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
  },
  listChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '5px 12px',
    borderRadius: 99,
    border: '1.5px solid var(--parchment)',
    background: 'var(--cream)',
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--ink-mid)',
    cursor: 'pointer',
    transition: 'all var(--transition)',
  },
  listChipActive: {
    background: 'var(--forest)',
    borderColor: 'var(--forest)',
    color: 'var(--cream)',
    fontWeight: 700,
  },
  checkRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    cursor: 'pointer',
  },
  checkbox: {
    width: 16,
    height: 16,
    accentColor: 'var(--terracotta)',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '16px 24px',
    borderTop: '1px solid var(--ink-ghost)',
    background: 'var(--cream)',
  },
  deleteBtn: {
    padding: '9px 16px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(232,93,74,0.10)',
    color: '#E85D4A',
    fontSize: 13,
    fontWeight: 600,
    border: '1px solid rgba(232,93,74,0.20)',
    cursor: 'pointer',
  },
  cancelBtn: {
    padding: '9px 16px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--cream-dark)',
    color: 'var(--ink-mid)',
    fontSize: 13,
    fontWeight: 500,
    border: '1px solid var(--parchment)',
    cursor: 'pointer',
  },
  saveBtn: {
    padding: '9px 20px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--terracotta)',
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
  },
};
