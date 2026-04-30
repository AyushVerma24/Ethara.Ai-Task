import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import TeamManager from '../components/TeamManager';

const STATUSES = ['Todo', 'In Progress', 'Done'];

const priorityConfig = {
  High:   { color: '#ef4444', bg: '#fef2f2', label: 'High' },
  Medium: { color: '#f59e0b', bg: '#fef9c3', label: 'Medium' },
  Low:    { color: '#10b981', bg: '#dcfce7', label: 'Low' },
};

const statusConfig = {
  'Todo':        { color: '#64748b', bg: '#f1f5f9', dot: '#94a3b8' },
  'In Progress': { color: '#6d28d9', bg: '#ede9fe', dot: '#8b5cf6' },
  'Done':        { color: '#15803d', bg: '#dcfce7', dot: '#10b981' },
};

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('board');
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAll = async () => {
    const [projRes, taskRes] = await Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/tasks/project/${id}`),
    ]);
    setProject(projRes.data);
    setTasks(taskRes.data);
  };

  useEffect(() => { fetchAll(); }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/tasks', { ...form, projectId: id });
      setForm({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' });
      setShowForm(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status });
    fetchAll();
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    fetchAll();
  };

  if (!project) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div style={{ width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const now = new Date();

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <Link to="/projects" style={{ fontSize: 13, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 12 }}>
          ← Back to Projects
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: '#0f172a', letterSpacing: '-0.5px', margin: 0 }}>{project.name}</h1>
            <p style={{ color: '#64748b', marginTop: 4, fontSize: 14 }}>{project.description || 'No description'}</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            {showForm ? 'Cancel' : '+ Add Task'}
          </button>
        </div>
      </div>

      {/* Task Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
        {STATUSES.map(s => (
          <div key={s} className="stat-card" style={{ padding: '14px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: statusConfig[s].dot }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s}</span>
            </div>
            <p style={{ fontSize: 28, fontWeight: 700, color: statusConfig[s].dot, margin: '6px 0 0', letterSpacing: '-1px' }}>
              {tasks.filter(t => t.status === s).length}
            </p>
          </div>
        ))}
      </div>

      {/* Add Task Form */}
      {showForm && (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>New Task</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleCreateTask}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Task Title *</label>
                <input className="input" placeholder="What needs to be done?" value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Description</label>
                <textarea className="input" placeholder="Add more details..."
                  value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ height: 72, resize: 'vertical' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select className="input" value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })}>
                  <option value="">Unassigned</option>
                  {project.members.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="input" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input className="input" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create Task'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '1px solid #e2e8f0', paddingBottom: 0 }}>
        {['board', 'team'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 18px', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 500, textTransform: 'capitalize',
              color: activeTab === tab ? '#6366f1' : '#64748b',
              borderBottom: activeTab === tab ? '2px solid #6366f1' : '2px solid transparent',
              transition: 'all 0.15s', marginBottom: -1,
            }}>
            {tab === 'board' ? '📋 Board' : '👥 Team'}
          </button>
        ))}
      </div>

      {/* Board View */}
      {activeTab === 'board' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {STATUSES.map(col => (
            <div key={col} className="kanban-col">
              <div className="kanban-header">
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: statusConfig[col].dot }} />
                <h4 style={{ fontSize: 13, fontWeight: 600, color: '#475569', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{col}</h4>
                <span style={{ marginLeft: 'auto', background: statusConfig[col].bg, color: statusConfig[col].color, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99 }}>
                  {tasks.filter(t => t.status === col).length}
                </span>
              </div>

              {tasks.filter(t => t.status === col).map(task => {
                const isOverdue = task.dueDate && new Date(task.dueDate) < now && task.status !== 'Done';
                const p = priorityConfig[task.priority] || priorityConfig.Medium;
                return (
                  <div key={task._id} className="task-card">
                    {/* Priority bar */}
                    <div style={{ height: 3, background: p.color, borderRadius: 99, marginBottom: 12, width: '40%' }} />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <p style={{ fontSize: 14, fontWeight: 600, color: '#0f172a', margin: 0, lineHeight: 1.4, flex: 1, paddingRight: 8 }}>{task.title}</p>
                      <span style={{ fontSize: 10, fontWeight: 700, color: p.color, background: p.bg, padding: '2px 7px', borderRadius: 99, whiteSpace: 'nowrap' }}>{task.priority}</span>
                    </div>

                    {task.description && (
                      <p style={{ fontSize: 12, color: '#64748b', margin: '0 0 10px', lineHeight: 1.5 }}>{task.description}</p>
                    )}

                    <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
                      {task.assignedTo && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#6366f1', color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {task.assignedTo.name.charAt(0)}
                          </div>
                          <span style={{ fontSize: 12, color: '#64748b' }}>{task.assignedTo.name}</span>
                        </div>
                      )}
                      {task.dueDate && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: isOverdue ? '#ef4444' : '#94a3b8', fontWeight: isOverdue ? 600 : 400 }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                          {isOverdue ? 'Overdue · ' : ''}{new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
                      {STATUSES.filter(s => s !== col).map(s => (
                        <button key={s} onClick={() => updateStatus(task._id, s)}
                          style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, border: `1px solid ${statusConfig[s].dot}22`, background: statusConfig[s].bg, color: statusConfig[s].color, cursor: 'pointer', fontWeight: 500 }}>
                          → {s}
                        </button>
                      ))}
                      {(user.role === 'Admin' || task.createdBy?._id === user._id) && (
                        <button onClick={() => deleteTask(task._id)}
                          style={{ fontSize: 11, padding: '4px 10px', borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', color: '#ef4444', cursor: 'pointer', fontWeight: 500, marginLeft: 'auto' }}>
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {tasks.filter(t => t.status === col).length === 0 && (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: '#cbd5e1', fontSize: 13 }}>
                  No tasks here
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Team View */}
      {activeTab === 'team' && (
        <TeamManager project={project} currentUser={user} onUpdate={fetchAll} />
      )}
    </div>
  );
}